"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

const CLINIC_NAME = "Lumivian Clinic";
const CLINIC_ADDRESS = "B-12, Green Park Main, New Delhi";
const CLINIC_TIMING = "Somvaar se Shukravaar, subah 9 baje se shaam 7 baje tak";
const CLINIC_FEES = "₹800 per consultation";
const DOCTOR_NAME = "Dr. Kavya Mehta";

type ConversationStage = "collectName" | "collectAge" | "collectConcern" | "collectSlot" | "completed";

type Message = {
  id: string;
  sender: "agent" | "patient";
  text: string;
  timestamp: number;
};

type AppointmentDetails = {
  name?: string;
  age?: number;
  concern?: string;
  slot?: string;
};

const FAQ_RESPONSES = [
  {
    keywords: ["doctor", "doctor ka naam", "kaun doctor", "dr"],
    reply: `Hamare senior consultant ${DOCTOR_NAME} ji hain. Unke paas 12+ saal ka anubhav hai ji.`
  },
  {
    keywords: ["timings", "time", "kab", "open"],
    reply: `Clinic timing ${CLINIC_TIMING} hai ji. Weekend par appointment request pe available rehte hain ji.`
  },
  {
    keywords: ["address", "kahaan", "kahan", "location"],
    reply: `Clinic ka address ${CLINIC_ADDRESS} hai ji. Landmark: Green Park Metro Station gate number 3 se 2 minute walking distance ji.`
  },
  {
    keywords: ["fee", "fees", "charge", "price", "cost"],
    reply: `Consultation fees ${CLINIC_FEES} hai ji. Payment cash, card, UPI sab accept karte hain ji.`
  },
  {
    keywords: ["services", "treatment", "ilaaj", "consult"],
    reply: `${CLINIC_NAME} mein hair, skin aur pain management ke liye personalised treatment plans milte hain ji.`
  }
];

function createMessage(sender: Message["sender"], text: string): Message {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    sender,
    text,
    timestamp: Date.now()
  };
}

function extractAge(input: string): number | undefined {
  const match = input.match(/(\d{1,3})/);
  if (!match) {
    return undefined;
  }
  const value = parseInt(match[1], 10);
  if (Number.isNaN(value) || value < 1 || value > 120) {
    return undefined;
  }
  return value;
}

function prettifyName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

function matchesKeywords(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

export default function ChatInterface() {
  const [stage, setStage] = useState<ConversationStage>("collectName");
  const [details, setDetails] = useState<AppointmentDetails>({});
  const [messages, setMessages] = useState<Message[]>(() => [
    createMessage(
      "agent",
      `Namaste ji! Main ${CLINIC_NAME} se bol rahi hoon. Aapka naam bataiye ji?`
    )
  ]);
  const [inputValue, setInputValue] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const currentPrompt = useMemo(() => {
    switch (stage) {
      case "collectName":
        return "Aapka naam bataiye ji.";
      case "collectAge":
        return "Aapki umar kitni hai ji?";
      case "collectConcern":
        return "Kis problem ke liye appointment lena chahenge ji? (jaise bal girna, dard, skin issue)";
      case "collectSlot":
        return "Aapko appointment kis din aur kis samay pe chahiye ji?";
      case "completed":
        return "Kya aapko kisi aur madad ki zaroorat hai ji?";
      default:
        return "";
    }
  }, [stage]);

  useEffect(() => {
    if (!listRef.current) {
      return;
    }
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const pushMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const pushAgentMessage = (text: string) => {
    pushMessage(createMessage("agent", text));
  };

  const handleFaqIfNeeded = (text: string): boolean => {
    const match = FAQ_RESPONSES.find((faq) => matchesKeywords(text, faq.keywords));
    if (!match) {
      return false;
    }
    pushAgentMessage(match.reply);
    if (stage !== "completed") {
      pushAgentMessage(currentPrompt);
    }
    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) {
      return;
    }
    const patientMessage = createMessage("patient", trimmed);
    pushMessage(patientMessage);
    setInputValue("");

    if (handleFaqIfNeeded(trimmed)) {
      return;
    }

    switch (stage) {
      case "collectName": {
        const name = prettifyName(trimmed);
        if (!name) {
          pushAgentMessage("Maaf kijiye ji, aapka naam samajh nahi aaya. Kripya dubara batayenge ji?");
          return;
        }
        setDetails((prev) => ({ ...prev, name }));
        pushAgentMessage(`Dhanyavaad ${name} ji! Aapki umar kitni hai ji?`);
        setStage("collectAge");
        return;
      }
      case "collectAge": {
        const age = extractAge(trimmed);
        if (!age) {
          pushAgentMessage("Maaf kijiye ji, umar samajh nahi aayi. Kripya sankhya me batayenge ji?");
          return;
        }
        setDetails((prev) => ({ ...prev, age }));
        pushAgentMessage("Bahut accha ji. Kis problem ke liye appointment lena chahenge ji?");
        setStage("collectConcern");
        return;
      }
      case "collectConcern": {
        setDetails((prev) => ({ ...prev, concern: trimmed }));
        pushAgentMessage("Theek hai ji. Aapko appointment kis din aur samay par chahiye ji?");
        setStage("collectSlot");
        return;
      }
      case "collectSlot": {
        const nextDetails: AppointmentDetails = {
          ...details,
          slot: trimmed
        };
        setDetails(nextDetails);
        const name = nextDetails.name ?? "aap";
        pushAgentMessage(
          `Bahut dhanyavaad ${name} ji. Aapka appointment confirm kar diya gaya hai. Clinic ka address aur timing WhatsApp/SMS me bhej diya jayega ji.`
        );
        pushAgentMessage(
          `Recap: Naam - ${nextDetails.name ?? "N/A"}, Umar - ${nextDetails.age ?? "N/A"}, Samasya - ${
            nextDetails.concern ?? "N/A"
          }, Preferred time - ${nextDetails.slot ?? trimmed}.`
        );
        pushAgentMessage("Kya aapko kisi aur sawaal ka jawab chahiye ji?");
        setStage("completed");
        return;
      }
      case "completed": {
        pushAgentMessage("Bilkul ji. Main note kar leti hoon ji. Kisi aur cheez me madad chahiye ji?");
        return;
      }
      default:
        return;
    }
  };

  return (
    <div className="chat">
      <div className="chat__history" ref={listRef} role="log" aria-live="polite">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`chat__bubble chat__bubble--${message.sender}`}
          >
            <span>{message.text}</span>
          </div>
        ))}
      </div>
      <form className="chat__composer" onSubmit={handleSubmit}>
        <label className="chat__label" htmlFor="patient-input">
          {currentPrompt}
        </label>
        <div className="chat__input-row">
          <input
            id="patient-input"
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Yahan likhiye ji..."
            autoComplete="off"
            className="chat__input"
          />
          <button className="chat__send" type="submit">
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
