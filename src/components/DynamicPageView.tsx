import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { ArrowLeft, Send, Sparkles, CheckCircle, FileText, AlertCircle } from "lucide-react";

export const DynamicPageView: React.FC<{ slug: string }> = ({ slug }) => {
  const { cmsSettings, navigateTo, showToast, updateCmsSettings } = useApp();
  const [formData, setFormData] = useState<{ [fieldLabel: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);

  // Check if it's a dynamic page
  const page = cmsSettings.dynamicPages.find(p => p.slug === slug && p.active);
  // Check if it's a dynamic form
  const form = cmsSettings.dynamicForms.find(f => f.id === slug || f.name.toLowerCase().replace(/\s+/g, "-") === slug);

  if (!page && !form) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4 animate-fade-in">
        <AlertCircle className="h-12 w-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Content Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The requested page or form is inactive, deleted, or does not exist.
        </p>
        <button
          onClick={() => navigateTo("home")}
          className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs"
        >
          Return Home
        </button>
      </div>
    );
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    // Validate required fields
    for (const field of form.fields) {
      if (field.required && !formData[field.label]) {
        showToast(`Please fill out the required field: ${field.label}`, "warning");
        return;
      }
    }

    // Add submission to dynamicForms schema
    const newSubmission = {
      id: `sub-${Date.now()}`,
      data: formData,
      submittedAt: new Date().toLocaleDateString()
    };

    const updatedForms = cmsSettings.dynamicForms.map(f => {
      if (f.id === form.id) {
        return {
          ...f,
          submissions: [newSubmission, ...(f.submissions || [])]
        };
      }
      return f;
    });

    const updatedSettings = {
      ...cmsSettings,
      dynamicForms: updatedForms
    };

    updateCmsSettings(updatedSettings, `New submission received for form "${form.name}"`);
    setSubmitted(true);
    showToast("Form submitted successfully!", "success");
  };

  const handleInputChange = (label: string, value: string) => {
    setFormData(prev => ({ ...prev, [label]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-8">
      {/* Back button */}
      <button
        onClick={() => navigateTo("home")}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Homepage</span>
      </button>

      {page && (
        <article className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {page.title}
          </h1>
          <div className="prose dark:prose-invert max-w-none text-sm text-slate-600 dark:text-slate-300 space-y-4 leading-relaxed font-medium">
            {page.content.split("\n").map((paragraph, index) => {
              if (paragraph.startsWith("# ")) {
                return (
                  <h2 key={index} className="text-xl font-bold text-slate-950 dark:text-white pt-2 border-b pb-1">
                    {paragraph.replace("# ", "")}
                  </h2>
                );
              }
              if (paragraph.startsWith("## ")) {
                return (
                  <h3 key={index} className="text-lg font-bold text-slate-800 dark:text-slate-200 pt-1">
                    {paragraph.replace("## ", "")}
                  </h3>
                );
              }
              if (paragraph.startsWith("- ")) {
                return (
                  <li key={index} className="ml-4 list-disc pl-1">
                    {paragraph.replace("- ", "")}
                  </li>
                );
              }
              return (
                <p key={index} className="whitespace-pre-line">
                  {paragraph}
                </p>
              );
            })}
          </div>
        </article>
      )}

      {form && (
        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-6 w-6 text-indigo-500" />
              <span>{form.name}</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {form.description}
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="h-14 w-14 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Submission Complete!</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Thank you for submitting. Our academic team has registered your responses in our database records.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({});
                }}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl"
              >
                Submit New Response
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              {form.fields.map((field) => (
                <div key={field.id} className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>

                  {field.type === "select" ? (
                    <select
                      required={field.required}
                      value={formData[field.label] || ""}
                      onChange={(e) => handleInputChange(field.label, e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Select an option...</option>
                      {field.options?.map((opt, i) => (
                        <option key={i} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === "radio" ? (
                    <div className="space-y-2 pt-1">
                      {field.options?.map((opt, i) => (
                        <label key={i} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300">
                          <input
                            type="radio"
                            name={field.id}
                            required={field.required}
                            value={opt}
                            checked={formData[field.label] === opt}
                            onChange={() => handleInputChange(field.label, opt)}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  ) : field.type === "checkbox" ? (
                    <div className="space-y-2 pt-1">
                      {field.options?.map((opt, i) => {
                        const currentValues = formData[field.label] ? formData[field.label].split(", ") : [];
                        const isChecked = currentValues.includes(opt);
                        const handleCheckboxChange = () => {
                          let nextValues;
                          if (isChecked) {
                            nextValues = currentValues.filter(v => v !== opt);
                          } else {
                            nextValues = [...currentValues, opt];
                          }
                          handleInputChange(field.label, nextValues.join(", "));
                        };

                        return (
                          <label key={i} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={handleCheckboxChange}
                              className="text-indigo-600 rounded focus:ring-indigo-500"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : field.type === "number" ? (
                    <input
                      type="number"
                      required={field.required}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      value={formData[field.label] || ""}
                      onChange={(e) => handleInputChange(field.label, e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <input
                      type="text"
                      required={field.required}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      value={formData[field.label] || ""}
                      onChange={(e) => handleInputChange(field.label, e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  )}
                </div>
              ))}

              <button
                type="submit"
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/15 flex items-center justify-center gap-1.5 active:scale-98 transition-all"
              >
                <Send className="h-4 w-4" />
                <span>Submit response</span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
