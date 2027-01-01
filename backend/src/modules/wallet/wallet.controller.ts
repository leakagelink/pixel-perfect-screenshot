import { Body, Controller, Get, Post, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthUser } from "../../common/auth.decorators";
import { WalletService } from "./wallet.service";

@ApiTags("wallet")
@ApiBearerAuth()
@Controller("me/wallet")
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  @Get() summary(@CurrentUser() user: AuthUser) { return this.wallet.summary(user.id); }
  @Get("transactions") transactions(@CurrentUser() user: AuthUser) { return this.wallet.transactions(user.id); }
  @Get("payouts") payouts(@CurrentUser() user: AuthUser) { return this.wallet.payouts(user.id); }
  @Get("earnings") earnings(@CurrentUser() user: AuthUser) { return this.wallet.earningsSeries(user.id); }
  @Get("method") method(@CurrentUser() user: AuthUser) { return this.wallet.payoutMethod(user.id); }
  @Put("method") saveMethod(@CurrentUser() user: AuthUser, @Body() body: { accountHolder?: unknown; upiId?: unknown }) {
    return this.wallet.savePayoutMethod(user.id, body);
  }
  @Post("payouts") withdraw(@CurrentUser() user: AuthUser, @Body() body: { amount: number; method: string }) {
    return this.wallet.requestWithdrawal(user.id, Number(body.amount), body.method);
  }
}
