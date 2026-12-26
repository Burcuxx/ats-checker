import { fileURLToPath } from "node:url";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { openKnowledgeBase, type KnowledgeBase } from "./knowledge";
import { createServer } from "./server";

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));

let knowledgeBase: Promise<KnowledgeBase> | undefined;

/** Opened by the first search, because loading the model takes a few seconds. A failure is tried again next time. */
function getKnowledgeBase(): Promise<KnowledgeBase> {
  knowledgeBase ??= openKnowledgeBase(packageDirectory).catch((error) => {
    knowledgeBase = undefined;
    throw error;
  });
  return knowledgeBase;
}

// stdout carries the protocol, so anything meant for people has to go to stderr
serveStdio(() => createServer(getKnowledgeBase), { onerror: (error) => console.error(error) });
