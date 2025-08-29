import { useState, useRef, DragEvent } from "react";
import { useRouter } from 'next/router';

export default function SubmitForm() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = (file: File) => {
    if (file && file.name.endsWith(".sol")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const fileContent = event.target?.result as string;
        setCode(fileContent);
        setFileName(file.name);
        setError(null);
      };
      reader.readAsText(file);
    } else {
      setError("Please upload a valid .sol file.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const apiRoute = "/api/audit";

    try {
      const response = await fetch(apiRoute, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          submission_id: crypto.randomUUID(),
          user_id: "local_user",
          contract_code: code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "An unknown error occurred.");
      }
      
      if (data.submission_id) {
        router.push(`/results/${data.submission_id}`);
      } else {
        throw new Error("Submission ID was not returned from the audit.");
      }

    } catch (err: any) {
      console.error("Error submitting audit:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <div
            className={`relative border-2 border-dashed rounded-lg p-4 transition-colors duration-200 ${
              isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="// Paste your Solidity code here, or drag and drop a .sol file"
              className="w-full h-96 p-4 bg-transparent font-mono text-sm focus:outline-none resize-none"
              required
            />
            <div className="absolute bottom-4 right-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".sol"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="px-4 py-2 bg-secondary text-secondary-foreground text-sm font-semibold rounded-md hover:bg-opacity-90 transition-colors"
                >
                  Upload File
                </button>
            </div>
             {fileName && (
              <div className="absolute bottom-4 left-4 text-xs text-gray-400">
                Loaded: <strong>{fileName}</strong>
              </div>
            )}
            {isDragging && (
                <div className="absolute inset-0 flex items-center justify-center bg-primary/20 rounded-lg pointer-events-none">
                    <p className="text-lg font-bold text-primary-foreground">Drop the .sol file here</p>
                </div>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || !code}
            className="w-full px-4 py-3 bg-primary text-primary-foreground font-bold rounded-md hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {isLoading ? "Auditing..." : "Audit Contract"}
          </button>
        </div>
      </form>
      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-md">
          <h3 className="font-bold mb-2 text-red-400">Audit Error:</h3>
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
}