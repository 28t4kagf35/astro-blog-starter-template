// Page type: Experience v3 (working copy, shown at /experience-v3 beside the original).
import { withShell } from "../../shell/SiteShell";
import { ExperienceV3, type ExperienceV3Content } from "./ExperienceV3";

export type { ExperienceV3Content };
export default withShell<ExperienceV3Content>(ExperienceV3);
