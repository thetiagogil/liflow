import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { createKeyClient } from "@/platform/supabase/server";
import type { Json } from "@/platform/supabase/database.types";
import { today } from "@/shared/utils/date";
import type { Ability } from "../domain/abilities";
import {
  changedLogs,
  deletedLogs,
  fromRow,
  newLogs,
  period,
  toRow,
} from "../domain/log";

/*
 * What an assistant outside the app can do, over the Model Context Protocol.
 * The key it sends is checked by the database, in every call. The texts here
 * are for the assistant and never on a screen, so they are in English.
 */

/** Answers one request of an assistant. Without a key that works, nothing. */
export async function answerAssistant(request: Request): Promise<Response> {
  const key = request.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/)?.[1];
  const opened = key && (await describeKey(key));
  if (!opened) return new Response(null, { status: 401 });

  const { fetch } = createMcpHandler(() => makeServer(key, opened));
  return fetch(request);
}

type Opened = { may: string[]; tracks: string[] };

async function describeKey(key: string): Promise<Opened | undefined> {
  const { data, error } = await createKeyClient().rpc(
    "describe_assistant_key",
    { in_key: key },
  );
  if (error) throw error;

  return data[0];
}

function makeServer(key: string, { may, tracks }: Opened) {
  const server = new McpServer(
    { name: "liflow", title: "Liflow", version: "1.0.0" },
    {
      instructions: [
        "Liflow keeps what one person logs about their body.",
        `They log: ${tracks.join(", ")}.`,
        `With this key you may: ${["read", ...may].join(", ")}. They can change that in Liflow, on the page Conta.`,
        "Before you add, change or delete, show the person what you will write and wait for their yes, unless they already gave you the exact values.",
        "Never guess a value you were not told. Ask, or leave it out.",
        "Write names and notes in the language the person uses.",
      ].join("\n"),
    },
  );

  server.registerTool(
    "read_logs",
    {
      title: "Read logs",
      description:
        "Reads what the person logged between two days: weight, sleep, food, workouts, pains and medicines. Also gives today's date.",
      inputSchema: period,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ from, to }) => {
      const { data, error } = await createKeyClient().rpc("read_body_logs", {
        in_key: key,
        first_day: from,
        last_day: to,
      });
      if (error) return refuse(error);

      const logs = Object.entries(data as Record<string, Row[]>).map(
        ([track, rows]) => [track, rows.map(fromRow)],
      );
      return give({ today: today(), logs: Object.fromEntries(logs) });
    },
  );

  const write =
    (action: Ability) =>
    async ({ logs }: { logs: Row[] }) => {
      const { data, error } = await createKeyClient().rpc("write_body_logs", {
        in_key: key,
        in_action: action,
        in_logs: logs.map(toRow) as Json,
      });

      return error ? refuse(error) : give((data as Row[]).map(fromRow));
    };

  server.registerTool(
    "add_logs",
    {
      title: "Add logs",
      description:
        "Adds logs, all of them or none. A day has one weight, one night and one of each meal: when it is already there, this is refused and nothing is written over.",
      inputSchema: newLogs,
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    write("add"),
  );
  server.registerTool(
    "change_logs",
    {
      title: "Change logs",
      description:
        "Changes logs that exist, all of them or none. Read them first and send each one whole, also what stays the same: what is left out is emptied.",
      inputSchema: changedLogs,
      annotations: {
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    write("change"),
  );
  server.registerTool(
    "delete_logs",
    {
      title: "Delete logs",
      description:
        "Deletes logs for good, all of them or none, and gives what they were.",
      inputSchema: deletedLogs,
      annotations: { destructiveHint: true, openWorldHint: false },
    },
    write("delete"),
  );

  return server;
}

type Row = Record<string, unknown>;

function give(result: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(result) }] };
}

/** What the database says for these is written to be read by an assistant. */
const explained = ["28000", "42501", "23505", "P0002"];

function refuse({ code, message }: { code: string; message: string }) {
  const text = explained.includes(code)
    ? message
    : "Liflow could not do this. Nothing was written.";

  return { ...give(text), isError: true };
}
