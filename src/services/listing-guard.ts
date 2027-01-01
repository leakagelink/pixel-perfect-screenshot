import type { AgentMessage } from "@/types";
import {
  AGENT_POLICY_REPLY,
  assertPrivateContent,
  isAllowedCompany,
  isAllowedGig,
  isAllowedJob,
  isAllowedOpportunity,
  isAllowedPost,
  isAllowedRole,
  isGovernmentQuestion,
  withAllowedAgentReply,
  withAllowedComments,
} from "@/utils/listing-policy";
import type { Services } from "./api/contracts";

const only = <T>(item: T | null, allowed: (value: T) => boolean): T | null =>
  item && allowed(item) ? item : null;

/** Keeps every data source limited to private-sector listings. */
export function withListingPolicy(base: Services): Services {
  const { jobs, gigs, publisher, opportunities, community, agent, employer, consultancy, recruitment } = base;
  // Replies to blocked questions are kept for this session and never reach the AI provider.
  let localReplies: { after: number; messages: AgentMessage[] }[] = [];
  let sequence = 0;

  const withLocalReplies = (history: AgentMessage[]): AgentMessage[] => {
    const merged = history.map(withAllowedAgentReply);
    let offset = 0;
    for (const reply of localReplies) {
      merged.splice(Math.min(reply.after + offset, merged.length), 0, ...reply.messages);
      offset += reply.messages.length;
    }
    return merged;
  };

  return {
    ...base,
    jobs: {
      ...jobs,
      list: async () => (await jobs.list()).filter(isAllowedJob),
      get: async (id) => only(await jobs.get(id), isAllowedJob),
      listCompanies: async () => (await jobs.listCompanies()).filter(isAllowedCompany),
      getCompany: async (id) => only(await jobs.getCompany(id), isAllowedCompany),
      listApplications: async () => (await jobs.listApplications()).filter(isAllowedRole),
      listInterviews: async () => (await jobs.listInterviews()).filter(isAllowedRole),
    },
    employer: {
      ...employer,
      jobs: async () => (await employer.jobs()).filter(isAllowedJob),
      saveCompany: async (input) => {
        assertPrivateContent([input.name, input.industry], [input.about, input.website]);
        return employer.saveCompany(input);
      },
      createJob: async (input) => {
        assertPrivateContent([input.title], [input.description, ...input.skills]);
        return employer.createJob(input);
      },
    },
    consultancy: {
      ...consultancy,
      saveProfile: async (input) => {
        assertPrivateContent([input.name], [input.about]);
        return consultancy.saveProfile(input);
      },
      addRequirement: async (input) => {
        assertPrivateContent([input.title]);
        return consultancy.addRequirement(input);
      },
    },
    recruitment: {
      ...recruitment,
      interviews: async () => (await recruitment.interviews()).filter(isAllowedRole),
    },
    gigs: {
      ...gigs,
      list: async () => (await gigs.list()).filter(isAllowedGig),
      get: async (id) => only(await gigs.get(id), isAllowedGig),
    },
    publisher: {
      ...publisher,
      createTask: async (draft) => {
        assertPrivateContent([draft.title, draft.category], [draft.description, draft.requirements]);
        return publisher.createTask(draft);
      },
    },
    opportunities: {
      ...opportunities,
      list: async () => (await opportunities.list()).filter(isAllowedOpportunity),
      get: async (id) => only(await opportunities.get(id), isAllowedOpportunity),
      share: async (draft) => {
        assertPrivateContent([draft.title, draft.company], [draft.description, draft.pay]);
        return opportunities.share(draft);
      },
    },
    community: {
      ...community,
      listPosts: async () =>
        (await community.listPosts()).filter(isAllowedPost).map(withAllowedComments),
      createPost: async (input) => {
        assertPrivateContent([], [input.body]);
        return community.createPost(input);
      },
      addComment: async (input) => {
        assertPrivateContent([], [input.body]);
        return withAllowedComments(await community.addComment(input));
      },
    },
    agent: {
      history: async () => withLocalReplies(await agent.history()),
      send: async (text) => {
        if (!isGovernmentQuestion(text)) return withLocalReplies(await agent.send(text));
        const history = await agent.history();
        sequence += 1;
        localReplies.push({
          after: history.length,
          messages: [
            { id: `policy-q-${sequence}`, from: "user", text },
            { id: `policy-a-${sequence}`, from: "agent", text: AGENT_POLICY_REPLY },
          ],
        });
        return withLocalReplies(history);
      },
      clear: async () => {
        localReplies = [];
        return withLocalReplies(await agent.clear());
      },
    },
  };
}
