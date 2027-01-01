export interface BankQuestion {
  question: string;
  options: string[];
  answer: number;
}

export interface BankAssessment {
  id: string;
  name: string;
  category: "Aptitude" | "Communication" | "Technical" | "Business" | "Industry";
  minutes: number;
  questions: BankQuestion[];
}

const q = (question: string, options: string[], answer: number): BankQuestion => ({ question, options, answer });

/** Built-in quizzes. Production upserts these so assessments work without a seed. */
export const ASSESSMENT_BANK: BankAssessment[] = [
  {
    id: "nk-aptitude",
    name: "Aptitude",
    category: "Aptitude",
    minutes: 12,
    questions: [
      q("What is 15% of 200?", ["20", "30", "15", "35"], 1),
      q("If a shirt costs ₹800 after a 20% discount, what was the original price?", ["₹960", "₹1,000", "₹900", "₹1,200"], 1),
      q("A train covers 180 km in 3 hours. What is its average speed?", ["50 km/h", "60 km/h", "90 km/h", "45 km/h"], 1),
      q("Find the next number: 2, 6, 12, 20, 30, ?", ["36", "40", "42", "44"], 2),
      q("If 8 workers finish a job in 6 days, how many days will 12 workers take at the same rate?", ["3", "4", "5", "9"], 1),
      q("The average of 10, 20, 30, 40 and 50 is:", ["25", "30", "35", "40"], 1),
      q("A shopkeeper buys an item for ₹500 and sells it for ₹575. What is the profit percentage?", ["10%", "12%", "15%", "20%"], 2),
      q("Which number is a prime?", ["21", "27", "29", "33"], 2),
    ],
  },
  {
    id: "nk-communication",
    name: "Communication",
    category: "Communication",
    minutes: 10,
    questions: [
      q("Which is the best way to open a formal work email?", ["Hey!!", "Yo", "Dear Ms. Sharma,", "Listen"], 2),
      q("A customer is upset. What should you do first?", ["Interrupt and explain the policy", "Listen and acknowledge the concern", "Ask them to call later", "Transfer without saying anything"], 1),
      q("Which sentence is clearest for a manager?", ["The thing is kind of delayed maybe.", "The report will be ready by 4 pm today.", "I'll try something soon.", "Whatever you want."], 1),
      q("In a meeting, if you do not understand a task, you should:", ["Stay silent and guess later", "Ask a specific clarifying question", "Complain to a colleague", "Leave the meeting"], 1),
      q("Which closing is appropriate for a professional email?", ["Sent from my phone lol", "Regards, Ananya", "Bye forever", "K"], 1),
      q("Active listening includes:", ["Planning your reply while the other person talks", "Repeating the key point to confirm you understood", "Checking your phone", "Changing the subject"], 1),
      q("Which phrase is best when you need more time?", ["I forgot.", "I can share an update by tomorrow 11 am.", "Not my job.", "Do it yourself."], 1),
      q("When giving feedback to a teammate, it is best to:", ["Blame them in a group chat", "Describe the specific issue and a suggested next step", "Ignore the problem", "Talk about them to others first"], 1),
    ],
  },
  {
    id: "nk-technical",
    name: "Technical",
    category: "Technical",
    minutes: 12,
    questions: [
      q("An Excel formula starts with which symbol?", ["=", "#", "?", "&"], 0),
      q("Which Excel function adds a range of numbers?", ["COUNT", "SUM", "AVERAGE", "MAX"], 1),
      q("In accounting, a debit to an expense account usually:", ["Decreases the expense", "Increases the expense", "Has no effect", "Closes the books"], 1),
      q("GST on a sale within the same Indian state is typically split into:", ["CGST and SGST", "Only IGST", "Customs duty", "Income tax"], 0),
      q("Which file type is commonly used for Excel workbooks?", [".xlsx", ".mp3", ".exe", ".psd"], 0),
      q("A primary key in a table is used to:", ["Store images", "Uniquely identify each row", "Print reports", "Change fonts"], 1),
      q("Which shortcut copies selected text on most computers?", ["Ctrl+V", "Ctrl+C", "Ctrl+Z", "Ctrl+P"], 1),
      q("If a VLOOKUP cannot find a value, Excel typically returns:", ["0", "#N/A", "TRUE", "blank always"], 1),
    ],
  },
  {
    id: "nk-business",
    name: "Business",
    category: "Business",
    minutes: 12,
    questions: [
      q("Revenue minus expenses is called:", ["Assets", "Profit", "Inventory", "Liability"], 1),
      q("A invoice is primarily a:", ["Job offer", "Request for payment for goods or services", "Leave application", "Tax refund"], 1),
      q("Working capital is:", ["Current assets minus current liabilities", "Only cash in the locker", "Long-term loans", "Owner's car"], 0),
      q("Which document lists goods sent to a customer with quantities?", ["Resume", "Delivery challan or invoice", "Offer letter", "ID card"], 1),
      q("If sales rise but cash does not, a common reason is:", ["Customers paying immediately", "Customers taking longer to pay", "Lower rent", "Fewer employees"], 1),
      q("A budget is used to:", ["Predict and control spending", "Replace accounting entirely", "Hire without interviews", "Avoid all risk"], 0),
      q("In a sales role, a qualified lead is someone who:", ["Has a need, budget or authority to buy", "Clicked a random ad once", "Works at a competitor only", "Asked for a free sample with no follow-up"], 0),
      q("Which is an example of a fixed cost?", ["Sales commission", "Monthly office rent", "Raw material per unit", "Courier charges per parcel"], 1),
    ],
  },
  {
    id: "nk-industry",
    name: "Industry",
    category: "Industry",
    minutes: 12,
    questions: [
      q("In retail, SKU usually means:", ["A unique code for a product variant", "A type of discount", "A store manager title", "A tax form"], 0),
      q("FIFO in inventory means:", ["First In, First Out", "Fast Invoice, Fast Order", "Final Income, Final Outlay", "Fixed Interest, Fixed Outgo"], 0),
      q("A customer support SLA often measures:", ["Office wall colour", "Response or resolution time", "Employee birthdays", "Number of chairs"], 1),
      q("In banking operations, KYC stands for:", ["Know Your Customer", "Keep Your Cash", "Key Yearly Credit", "Known Yield Certificate"], 0),
      q("Which is a common duty of an accounts executive?", ["Recording invoices and reconciling payments", "Designing the company logo only", "Driving delivery vans only", "Writing novels"], 0),
      q("In digital marketing, CTR means:", ["Click-through rate", "Customer tax return", "Cost to recruit", "Call transfer record"], 0),
      q("A warehouse pick list tells staff:", ["Which items to collect for an order", "The company holiday calendar", "How to write a resume", "The CEO's schedule"], 0),
      q("For a field sales visit, a beat plan is:", ["A route and list of outlets to cover", "A music playlist", "A salary slip", "A leave form"], 0),
    ],
  },
];

export const ASSESSMENT_IDS = ASSESSMENT_BANK.map((item) => item.id);

export function publicQuestions(questions: BankQuestion[]): { question: string; options: string[] }[] {
  return questions.map(({ question, options }) => ({ question, options }));
}

export function readQuestions(value: unknown): BankQuestion[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { question?: unknown; q?: unknown; options?: unknown; answer?: unknown };
    const question = typeof row.question === "string" ? row.question : typeof row.q === "string" ? row.q : "";
    const options = Array.isArray(row.options) ? row.options.filter((option): option is string => typeof option === "string") : [];
    const answer = typeof row.answer === "number" ? row.answer : -1;
    if (!question || options.length < 2 || answer < 0 || answer >= options.length) return [];
    return [{ question, options, answer }];
  });
}
