import { fitness, health } from "@/modules/body/module";
import { finance } from "@/modules/finance/module";
import type { AppModule } from "@/shared/module";

/** The modules of the app, in the order of the menus. */
export const modules: AppModule[] = [finance, fitness, health];
