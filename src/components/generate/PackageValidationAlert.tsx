import { AlertCircle, AlertTriangle } from 'lucide-react';
import { formatValidationIssueHuman } from '../../utils/package-normalizer';
import type { ValidationIssue } from '../../utils/package-validator';
import { CopyRepairPromptButton } from './CopyRepairPromptButton';

interface PackageValidationAlertProps {
  warnings?: string[];
  errors?: ValidationIssue[];
  rawOutput?: string;
  maxErrors?: number;
  failureTitle?: string;
  showRepairButton?: boolean;
}

export function PackageValidationAlert({
  warnings = [],
  errors = [],
  rawOutput = '',
  maxErrors = 8,
  failureTitle,
  showRepairButton = false,
}: PackageValidationAlertProps) {
  if (warnings.length === 0 && errors.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {warnings.length > 0 && (
        <div role="status" className="clay-feedback-doubt rounded-2xl p-3.5 flex flex-col gap-1 text-xs leading-relaxed">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <AlertTriangle size={14} strokeWidth={2} className="shrink-0" />
            Penyelamatan Otomatis
          </p>
          {warnings.map((warn, idx) => (
            <p key={idx} className="wrap-break-word">{warn}</p>
          ))}
        </div>
      )}

      {errors.length > 0 && (
        <div role="alert" className="clay-feedback-wrong rounded-2xl p-4 flex flex-col gap-2">
          <p className="inline-flex items-center gap-2 text-xs font-semibold">
            <AlertCircle size={15} strokeWidth={2} className="shrink-0" />
            {failureTitle ?? `Format belum pas (${errors.length} kendala)`}
          </p>
          <ul className="max-h-40 overflow-y-auto flex flex-col gap-1 text-xs">
            {errors.slice(0, maxErrors).map((err, idx) => (
              <li key={`${err.path}-${idx}`} className="leading-relaxed wrap-break-word">
                {formatValidationIssueHuman(err)}
              </li>
            ))}
          </ul>
          {showRepairButton && rawOutput.trim() && (
            <CopyRepairPromptButton rawOutput={rawOutput} errors={errors} />
          )}
        </div>
      )}
    </div>
  );
}
