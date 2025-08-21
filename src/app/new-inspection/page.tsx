import { InspectionForm } from "@/components/inspection/InspectionForm";

export default function NewInspectionPage() {
  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-headline">Новый отчет об осмотре</h1>
        <p className="text-muted-foreground">Заполните все поля для создания детального отчета.</p>
      </div>
      <InspectionForm />
    </div>
  );
}
