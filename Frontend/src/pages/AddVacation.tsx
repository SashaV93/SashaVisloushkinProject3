import { api } from "../api";
import { VacationForm } from "../components/VacationForm";

export function AddVacation() {
    return <VacationForm title="Add Vacation" submitLabel="Add vacation" onSave={api.addVacation} />;
}
