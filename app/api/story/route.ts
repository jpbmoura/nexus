import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { SYSTEM_PROMPT } from "@/lib/story-prompt";
import { StoryResponseSchema } from "@/lib/schema";

// Regras simples de progressão de tensão
function applyTension(action: string, tension: number) {
  const tensionMap: Record<string, number> = {
    START: 0,
    scan_environment: +5,
    inspect_panels: +5,
    access_terminal: +10,
    override_protocol: +20,
    force_shutdown: +25,
    run_to_hatch: +10,
    ignore_protocols: +15,
  };

  const delta = tensionMap[action] ?? 0;
  const nextTension = Math.min(100, Math.max(0, tension + delta));

  return nextTension;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action: string = body.action;
    const prevState = body.state ?? {};

    // 1️⃣ Normaliza estado
    const currentTension =
      typeof prevState.tension === "number" ? prevState.tension : 10;

    // 2️⃣ Aplica regra de progressão
    const nextTension = applyTension(action, currentTension);

    const nextState = {
      ...prevState,
      tension: nextTension,
    };

    // 3️⃣ Chamada OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "assistant",
          content: `Estado atual da história (use para ajustar a narrativa):\n${JSON.stringify(
            nextState,
            null,
            2
          )}`,
        },
        {
          role: "user",
          content: `ACTION: ${action}`,
        },
      ],
    });

    const content = completion.choices[0].message.content;

    const parsed = StoryResponseSchema.parse(JSON.parse(content ?? "{}"));

    // 4️⃣ Retorna narrativa + opções + estado atualizado
    return NextResponse.json({
      ...parsed,
      state: nextState,
    });
  } catch (error) {
    console.error("Story route error:", error);
    return NextResponse.json(
      { error: "Failed to continue story" },
      { status: 500 }
    );
  }
}
