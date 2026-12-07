import Header from "@/components/Header";
import Hero from "@/components/Hero";
import {
  Atuacao,
  Contato,
  Desafios,
  Diferencial,
  Footer,
  Galeria,
  Ganhos,
  Manifesto,
  Metodo,
  Prova,
  Video,
} from "@/components/Sections";

export default function Home() {
  return (
    <div className="grain">
      <Header />
      <main id="conteudo">
        <Hero />
        <Desafios />
        <Diferencial />
        <Manifesto />
        <Ganhos />
        <Atuacao />
        <Prova />
        <Galeria />
        <Metodo />
        <Video />
        <Contato />
      </main>
      <Footer />
    </div>
  );
}
