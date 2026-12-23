'use client';

import { useCallback, useState } from 'react';
import type { ActionResult } from '@/lib/action-result';
import { callAction } from '@/lib/call-action';
import type { FieldErrors } from '@/lib/form';

export function useSubmit() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);

  const submit = useCallback(
    async <Output>(
      work: () => Promise<ActionResult<Output>>,
      onSuccess?: (output: Output) => void,
    ): Promise<void> => {
      setPending(true);
      const result = await callAction(work);
      setPending(false);
      if (result.ok) {
        setErrors({});
        onSuccess?.(result.data);
        return;
      }
      setErrors(result.error.fieldErrors ?? { _form: [result.error.message] });
      setAttempt((value) => value + 1);
    },
    [],
  );

  return { errors, attempt, pending, submit };
}
