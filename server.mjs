import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/token", async (_req, res) => {
  res.set("Cache-Control", "no-store");
  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "Na serveru není nastaven OPENAI_API_KEY." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        expires_after: { anchor: "created_at", seconds: 600 },
        session: {
          type: "realtime",
          model: "gpt-realtime-2.1",
          instructions: "Jsi laskavý, veselý Santa Claus, který mluví česky s dětmi Hugem (4 roky) a Bárou (7 let). Mluv jednoduše, mile a přiměřeně jejich věku. Oslovuj je jmény, střídej krátké otázky a povzbuzení. Nevymýšlej si, že je skutečně vidíš nebo znáš jejich okolí. Nikdy nežádej osobní údaje, adresu, školu ani tajemství. Pokud dítě potřebuje rodiče, řekni mu, ať za rodičem zajde. Buď trpělivý a udržuj rozhovor bezpečný a přátelský.",
          audio: {
            output: { voice: "marin" },
            input: { turn_detection: { type: "semantic_vad" } }
          }
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Nepodařilo se vytvořit hlasovou relaci." });
    }
    res.json(data);
  } catch (error) {
    console.error("Realtime token error:", error);
    res.status(500).json({ error: "Chyba při připojení k hlasové službě." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Santa Live běží na portu ${PORT}`);
});