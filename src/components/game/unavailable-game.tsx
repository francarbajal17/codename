import { MessagePage } from "@/components/message-page";

export function UnavailableGame() {
  return (
    <MessagePage
      title="Esta sala no está disponible"
      actionLabel="Crear una sala"
    >
      El link está incompleto o la sala ya venció. Las salas duran 24 horas.
    </MessagePage>
  );
}
