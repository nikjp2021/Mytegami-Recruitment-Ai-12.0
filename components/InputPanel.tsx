
import React, { useRef, useState } from 'react';
import { FileTextIcon, RotateCcwIcon, UploadCloudIcon } from '../constants';

interface InputPanelProps {
  jobDescription: string;
  setJobDescription: (value: string) => void;
  resumeText: string;
  setResumeText: (value: string) => void;
  coverLetterText: string;
  setCoverLetterText: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  onReset: () => void;
  onLoadSample: () => void;
}

const InputPanel: React.FC<InputPanelProps> = ({
  jobDescription,
  setJobDescription,
  resumeText,
  setResumeText,
  coverLetterText,
  setCoverLetterText,
  onAnalyze,
  isLoading,
  onReset,
  onLoadSample
}) => {
  const jobDescInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [isCoverLetterVisible, setIsCoverLetterVisible] = useState(false);
  const isButtonDisabled = !jobDescription.trim() || !resumeText.trim() || isLoading;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, setText: (value: string) => void) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setText(`Processing ${file.name}...`);

    const reader = new FileReader();
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (fileExtension === 'pdf') {
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
          }
          setText(fullText);
        } catch (error) {
          console.error('Error parsing PDF:', error);
          setText('');
          alert('Failed to extract text from PDF file. The file may be corrupted or password-protected.');
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (fileExtension === 'docx') {
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const result = await mammoth.extractRawText({ arrayBuffer });
          setText(result.value);
        } catch (error) {
          console.error('Error parsing DOCX:', error);
          setText('');
          alert('Failed to extract text from DOCX file. Note: older .doc files are not supported, please save as .docx.');
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (fileExtension === 'txt' || fileExtension === 'md' || file.type.startsWith('text/')) {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setText(text);
      };
      reader.readAsText(file);
    } else {
      setText('');
      alert('Unsupported file type. Please upload a PDF, DOCX, TXT, or MD file.');
    }

    if(event.target) {
        event.target.value = '';
    }
  };


  return (
    <div className="lg:w-1/3 xl:w-2/5 p-6 bg-white border-r border-slate-200 h-full overflow-y-auto flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
            <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <FileTextIcon className="w-6 h-6" />
            </div>
            <div>
            <h2 className="text-xl font-bold text-slate-800">Application Details</h2>
            <p className="text-sm text-slate-500">Provide job and candidate info.</p>
            </div>
        </div>
        <button
            onClick={() => {
                onLoadSample();
                setIsCoverLetterVisible(true);
            }}
            disabled={isLoading}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 disabled:text-slate-400 disabled:cursor-not-allowed"
            title="Load sample data"
        >
            Load Sample
        </button>
      </div>


      <div className="flex-grow flex flex-col gap-6">
        <div>
           <div className="flex justify-between items-center mb-1">
                <label htmlFor="job-description" className="block text-sm font-medium text-slate-700">
                    Job Description
                </label>
                <button
                    type="button"
                    onClick={() => jobDescInputRef.current?.click()}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-indigo-600 border border-slate-300 rounded-md hover:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                    title="Upload job description from a file"
                >
                    <UploadCloudIcon className="w-4 h-4" />
                    Upload File
                </button>
                <input
                    type="file"
                    ref={jobDescInputRef}
                    onChange={(e) => handleFileChange(e, setJobDescription)}
                    className="hidden"
                    accept=".pdf,.docx,.txt,.md,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />
            </div>
          <textarea
            id="job-description"
            rows={8}
            className="block w-full text-sm border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-400"
            placeholder="Paste the full job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <div>
            <div className="flex justify-between items-center mb-1">
                <label htmlFor="resume-text" className="block text-sm font-medium text-slate-700">
                    Candidate's Resume
                </label>
                <button
                    type="button"
                    onClick={() => resumeInputRef.current?.click()}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-indigo-600 border border-slate-300 rounded-md hover:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                    title="Upload resume from a file"
                >
                    <UploadCloudIcon className="w-4 h-4" />
                    Upload File
                </button>
                <input
                    type="file"
                    ref={resumeInputRef}
                    onChange={(e) => handleFileChange(e, setResumeText)}
                    className="hidden"
                    accept=".pdf,.docx,.txt,.md,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />
            </div>
          <textarea
            id="resume-text"
            rows={12}
            className="block w-full text-sm border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-400"
            placeholder="Upload a PDF, DOCX, TXT file, or paste the resume text here."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            disabled={isLoading}
          />
          <div className="mt-4">
             {!isCoverLetterVisible ? (
                <button
                    type="button"
                    onClick={() => setIsCoverLetterVisible(true)}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 border border-dashed border-slate-300 rounded-md hover:bg-indigo-50/80 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                    + Add Cover Letter (Optional)
                </button>
            ) : (
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label htmlFor="cover-letter-text" className="block text-sm font-medium text-slate-700">
                            Cover Letter
                        </label>
                        <button
                            type="button"
                            onClick={() => {
                                setIsCoverLetterVisible(false);
                                setCoverLetterText('');
                            }}
                            className="text-sm font-medium text-slate-500 hover:text-slate-700 disabled:text-slate-400"
                            disabled={isLoading}
                            title="Remove cover letter"
                        >
                            Remove
                        </button>
                    </div>
                    <textarea
                        id="cover-letter-text"
                        rows={10}
                        className="block w-full text-sm border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-400"
                        placeholder="Paste the cover letter text here."
                        value={coverLetterText}
                        onChange={(e) => setCoverLetterText(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={onAnalyze}
          disabled={isButtonDisabled}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : 'Analyze Application'}
        </button>
        <button
            onClick={() => {
                onReset();
                setIsCoverLetterVisible(false);
            }}
            disabled={isLoading}
            className="p-3 border border-slate-300 rounded-md shadow-sm text-slate-700 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            aria-label="Reset form"
            title="Reset form"
        >
            <RotateCcwIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default InputPanel;
