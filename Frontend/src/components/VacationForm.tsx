import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { getErrorMessage, imageUrl } from "../api";
import type { Vacation } from "../types";
import { Field } from "./Field";

interface Fields {
    destination: string;
    description: string;
    startDate: string;
    endDate: string;
    price: string;
    image: FileList;
}

interface Props {
    title: string;
    submitLabel: string;
    vacation?: Vacation;    // Given only when editing
    onSave: (data: FormData) => Promise<unknown>;
}

function localToday(): string {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
}

export function VacationForm({ title, submitLabel, vacation, onSave }: Props) {
    const navigate = useNavigate();
    const [serverError, setServerError] = useState("");
    const [preview, setPreview] = useState(vacation && imageUrl(vacation.imageName));
    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Fields>({
        defaultValues: vacation && {
            destination: vacation.destination,
            description: vacation.description,
            startDate: vacation.startDate,
            endDate: vacation.endDate,
            price: String(vacation.price)
        }
    });

    const isNew = !vacation;
    const minStart = isNew ? localToday() : undefined;
    const startDate = watch("startDate");
    const file = watch("image")?.[0];

    useEffect(() => {
        if (!file) {
            setPreview(vacation && imageUrl(vacation.imageName));
            return;
        }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file, vacation]);

    async function save({ image, ...fields }: Fields) {
        setServerError("");
        const data = new FormData();
        Object.entries(fields).forEach(([name, value]) => data.append(name, value));
        if (image?.[0]) data.append("image", image[0]);
        try {
            await onSave(data);
            navigate("/admin");
        }
        catch (err) {
            setServerError(getErrorMessage(err));
        }
    }

    const notBlank = (name: string) => (value: string) => value.trim() !== "" || `${name} is required`;

    return (
        <form className="panel" onSubmit={handleSubmit(save)} noValidate>
            <h1>{title}</h1>
            <Field label="Destination" error={errors.destination?.message}>
                <input maxLength={100} {...register("destination", { validate: notBlank("Destination") })} />
            </Field>
            <Field label="Description" error={errors.description?.message}>
                <textarea rows={5} maxLength={2000} {...register("description", { validate: notBlank("Description") })} />
            </Field>
            <div className="field-row">
                <Field label="Start on" error={errors.startDate?.message}>
                    <input type="date" min={minStart} {...register("startDate", {
                        required: "Start date is required",
                        validate: value => !minStart || value >= minStart || "Start date cannot be in the past"
                    })} />
                </Field>
                <Field label="End on" error={errors.endDate?.message}>
                    <input type="date" min={startDate || minStart} {...register("endDate", {
                        required: "End date is required",
                        validate: (value, form) => value >= form.startDate || "End date cannot be before the start date"
                    })} />
                </Field>
            </div>
            <Field label="Price ($)" error={errors.price?.message}>
                <input type="number" min={0} max={10000} step="0.01" {...register("price", {
                    required: "Price is required",
                    min: { value: 0, message: "Price cannot be negative" },
                    max: { value: 10000, message: "Price cannot be more than 10,000" }
                })} />
            </Field>
            <Field label="Cover image" error={errors.image?.message}>
                <span className="image-picker">
                    {preview && <img src={preview} alt="Cover preview" />}
                    <span className="button small">{preview ? "Change image" : "Select image"}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" {...register("image", {
                        validate: files => {
                            if (!files?.[0]) return !isNew || "Image is required";
                            return files[0].size <= 5 * 1024 * 1024 || "The image can be up to 5 MB";
                        }
                    })} />
                </span>
            </Field>
            {serverError && <p className="error" role="alert">{serverError}</p>}
            <button className="button primary" disabled={isSubmitting}>{submitLabel}</button>
            <button type="button" className="button" onClick={() => navigate("/admin")}>Cancel</button>
        </form>
    );
}
