import ChatInterface from "@/components/ChatInterface";

export default function HomePage() {
  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <h1>Lumivian Clinic Reception</h1>
          <p>Hindi-first virtual receptionist assisting patients with appointment scheduling.</p>
        </header>
        <ChatInterface />
      </section>
    </main>
  );
}
