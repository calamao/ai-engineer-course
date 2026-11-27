import "dotenv/config";
import * as z from "zod";
import { initChatModel } from "langchain";
// import type {BaseChatModel} from "@langchain/core/";

type Decision = "APT" | "REVIEW" | "DISCARD";

const DECISION_CRITERIA: Record<Decision, string> = {
  APT: "al menos 3 años de experiencia en backend y experiencia con Python",
  DISCARD:
    "menos de 1 año de experiencia, o ninguna experiencia en desarrollo.",
  REVIEW:
    "el resto, por ejemplo, 2 años de experiencia o experiencia en backend con otro lenguaje.",
};

async function main(): Promise<void> {}

await main();
