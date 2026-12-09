import { useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { downloadDocument, useDeleteDocument, useDocuments, useUploadDocument } from "@/lib/documents";
import { ApiError } from "@/lib/queryClient";

export function AccountDocuments() {
  const tr = useIntlayer("account");
  const documents = useDocuments();
  const upload = useUploadDocument();
  const remove = useDeleteDocument();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendFiles = (files: File[]) => {
    const pdfs = files.filter(isPdf);
    if (pdfs.length !== files.length) {
      setError(String(tr.pdfOnly));
    }
    if (pdfs.length === 0) {
      return;
    }
    if (pdfs.length === files.length) {
      setError(null);
    }
    void (async () => {
      for (const file of pdfs) {
        try {
          await upload.mutateAsync(file);
        } catch (reason: unknown) {
          setError(reason instanceof ApiError ? reason.detail : String(tr.unavailable));
          return;
        }
      }
    })();
  };

  const items = documents.data?.documents ?? [];

  return (
    <div
      data-file-drop="documents"
      className="relative flex min-h-0 flex-1 flex-col"
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
          return;
        }
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragging(false);
        sendFiles([...event.dataTransfer.files]);
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <p className="text-sm text-muted-foreground">{tr.drop}</p>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={(event) => {
            const chosen = [...(event.target.files ?? [])];
            event.target.value = "";
            sendFiles(chosen);
          }}
        />
        <Button type="button" variant="outline" disabled={upload.isPending} onClick={() => fileRef.current?.click()}>
          {upload.isPending ? <Spinner /> : tr.add}
        </Button>
      </div>
      {documents.isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner />
        </div>
      ) : null}
      {!documents.isLoading && items.length === 0 ? (
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">{tr.empty}</p>
      ) : null}
      {items.length > 0 ? (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {items.map((document) => (
            <li key={document.document_id} className="flex items-center gap-3 border-b px-4 py-3">
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left text-sm hover:underline"
                onClick={() => {
                  setError(null);
                  void downloadDocument(document.document_id, document.filename).catch((reason: unknown) => {
                    setError(reason instanceof ApiError ? reason.detail : String(tr.unavailable));
                  });
                }}
              >
                {document.filename}
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={remove.isPending}
                onClick={() => {
                  setError(null);
                  remove.mutate(document.document_id, {
                    onError: (reason: unknown) => {
                      setError(reason instanceof ApiError ? reason.detail : String(tr.unavailable));
                    },
                  });
                }}
              >
                {tr.remove}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {documents.error ? (
        <p role="alert" className="px-4 py-2 text-sm text-destructive">
          {documents.error instanceof ApiError ? documents.error.detail : String(tr.unavailable)}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {dragging ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center border-2 border-dashed border-primary bg-background/80 text-sm">
          {tr.drop}
        </div>
      ) : null}
    </div>
  );
}

function isPdf(file: File): boolean {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}
