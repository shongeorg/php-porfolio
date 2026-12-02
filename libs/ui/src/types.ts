export type ActionResult = {
  errors?: string[];
  message?: string;
  values?: Record<string, unknown>;
};

export type FormAction = (formData: FormData) => Promise<ActionResult>;
