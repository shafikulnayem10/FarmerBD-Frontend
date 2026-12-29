import { Logo } from "@/components/Logo";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-3 p-6 text-center">
      <Logo size={80} />
      <h1 className="text-3xl font-bold text-primary">FarmerBD</h1>
      <p className="text-muted">Fresh produce, straight from the farmer.</p>
      <p className="text-muted">সরাসরি কৃষকের কাছ থেকে তাজা পণ্য।</p>
    </main>
  );
}