import Anthropic from "@anthropic-ai/sdk"

type Role = "user" | "assistant"

interface Message {
  role: Role,
  content: string
}

const client = new Anthropic({  apiKey: Bun.env.ANTHROPIC_API_KEY   })

const history: Message[] = []

const ask = (prompt: string): Promise<string> => {
  return new Promise((resolve) => {
    process.stdout.write(prompt)
    process.stdin.setEncoding("utf8")
    process.stdin.once("data", (data) => {
      resolve(data.toString().trim())
    })
  })
}

async function chat(history: Message[]): Promise<string> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    messages: history
  })

  const block = response.content[0]
  if (block && block.type === "text") return block.text

  return ""
}

async function main() {
  console.log("Welcome to Gendu 🤖  (type 'exit' to quit)\n")

  while (true) {
    const input = await ask("> ")

    if (input.toLowerCase() === "exit") {
      console.log("Goodbye! 👋")
      process.exit(0)
    }

    history.push({ role: "user", content: input })

    const reply = await chat(history)

    history.push({ role: "assistant", content: reply })

    console.log("\nGendu:", reply, "\n")
  }
}

main()
