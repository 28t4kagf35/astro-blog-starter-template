// Page type: Learn v3 (working copy, shown at /learn-v3 beside the original).
import { withShell } from "../../shell/SiteShell";
import { LearnV3, type LearnV3Content } from "./LearnV3";

export type { LearnV3Content };
export default withShell<LearnV3Content>(LearnV3);
