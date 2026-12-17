import { Config } from "@remotion/cli/config";
type GL = "swangle" | "angle" | "egl" | "swiftshader" | "vulkan" | "angle-egl";
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as GL) || "swangle");
