import { ImagePlus, Trash2 } from "lucide-react";
import { type ChangeEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SlipImage } from "@/features/transaction-form/slip-image";
import { text } from "@/lib/text";

const t = text.transactionForm;

const usePreview = (file: File | null) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return setUrl(null);
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
};

type ImageFieldProps = { file: File | null; onFileChange: (file: File | null) => void };

/** An optional picture of a slip or receipt for something added by hand. */
export const ImageField = ({ file, onFileChange }: ImageFieldProps) => {
  const label = useId();
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);
  const [wrongType, setWrongType] = useState(false);
  const url = usePreview(file);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0];
    // Without this, picking the same image again does nothing.
    event.target.value = "";
    if (!next) return;
    const isImage = next.type.startsWith("image/");
    setWrongType(!isImage);
    if (isImage) onFileChange(next);
  };
  const remove = () => {
    onFileChange(null);
    // The remove button is about to disappear, so focus moves to the button that stays.
    picker.current?.focus();
  };

  return (
    <div role="group" aria-labelledby={label} className="flex flex-col gap-1.5">
      <p id={label} className="text-sm font-medium">
        {t.image} <span className="font-normal text-muted-foreground">{t.optional}</span>
      </p>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      <div className="flex items-center gap-3">
        {url && <SlipImage url={url} />}
        <Button ref={picker} variant="outline" className="min-w-0 flex-1" onClick={() => input.current?.click()}>
          <ImagePlus />
          {file ? t.changeImage : t.addImage}
        </Button>
        {file && (
          <Button variant="ghost" size="icon" aria-label={t.removeImage} onClick={remove} className="text-destructive">
            <Trash2 />
          </Button>
        )}
      </div>
      {wrongType && (
        <p role="alert" className="text-sm text-destructive">
          {t.notAnImage}
        </p>
      )}
    </div>
  );
};
