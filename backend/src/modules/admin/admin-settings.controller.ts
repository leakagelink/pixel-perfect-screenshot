import { Body, Controller, Get, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/auth.decorators";
import { ComnexaService } from "../comnexa/comnexa.service";
import { ComnexaSettingsDto } from "../auth/auth.dto";

@ApiTags("admin")
@ApiBearerAuth()
@Controller("admin/integrations")
export class AdminSettingsController {
  constructor(private readonly comnexa: ComnexaService) {}

  @Roles("ADMIN", "SUPER_ADMIN")
  @Get("comnexa")
  getComnexa() {
    return this.comnexa.getPublicConfig();
  }

  @Roles("ADMIN", "SUPER_ADMIN")
  @Put("comnexa")
  updateComnexa(@Body() dto: ComnexaSettingsDto) {
    return this.comnexa.updateConfig(dto);
  }
}
