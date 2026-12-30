import { MessagePage } from "@/components/message-page";

export default function NotFound() {
  return (
    <MessagePage title="Esa página no existe" actionLabel="Ir al inicio">
      Revisá el link que te pasaron o empezá una partida nueva.
    </MessagePage>
  );
}
