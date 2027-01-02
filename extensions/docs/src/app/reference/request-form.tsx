import { Button } from '@agentage/components/button';
import { FormField } from '@agentage/components/form-field';
import { Input, Textarea } from '@agentage/components/input';
import { useState } from 'react';
import { parseJson } from '../../lib/docs/reference/body-text.js';
import type { RefField, RefRoute } from '../../lib/docs/reference/reference.types.js';
import {
  fieldValue,
  inputsOf,
  withField,
  type RequestValues,
} from '../../lib/docs/reference/request.js';
import { countText } from '../../lib/docs/reference/texts.js';

type Props = {
  route: RefRoute;
  values: RequestValues;
  onChange: (values: RequestValues) => void;
};

const isOptional = (f: RefField) => !f.required && f.in !== 'path';

type FieldProps = Omit<Props, 'route'> & { field: RefField; focus: boolean };

const focusOn = (el: HTMLInputElement | null) => el?.focus();

const Field = ({ field, focus, values, onChange }: FieldProps) => (
  <FormField label={field.name} required={!isOptional(field)}>
    <Input
      ref={focus ? focusOn : undefined}
      mono
      placeholder={`${field.type}, ${field.in}`}
      autoComplete="off"
      value={fieldValue(values, field)}
      onChange={(e) => onChange(withField(values, field, e.target.value))}
    />
  </FormField>
);

export const isJson = (text: string): boolean => parseJson(text) !== undefined;

const Body = ({ values, onChange }: Omit<Props, 'route'>) => {
  const valid = isJson(values.body);
  return (
    <FormField label="Body, JSON" {...(!valid && { error: 'This is not valid JSON.' })}>
      <Textarea
        mono
        autoGrow
        spellCheck={false}
        error={!valid}
        value={values.body}
        onChange={(e) => onChange({ ...values, body: e.target.value })}
      />
    </FormField>
  );
};

const Fields = ({ route, values, onChange }: Props) => {
  const [all, setAll] = useState(false);
  const inputs = inputsOf(route);
  const optional = inputs.filter(isOptional);
  const shown = inputs.filter((f) => all || !isOptional(f));
  return (
    <>
      {shown.map((f) => {
        const focus = all && f === optional[0];
        return <Field key={`${f.in} ${f.name}`} {...{ field: f, focus, values, onChange }} />;
      })}
      {optional.length > 0 && !all && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => setAll(true)}>
          Show {countText(optional.length, 'optional field')}
        </Button>
      )}
    </>
  );
};

/** The fields of one call: the required ones, the optional ones on request, and the body. */
export const RequestForm = ({ route, values, onChange }: Props) =>
  inputsOf(route).length || route.body?.json ? (
    <div className="flex flex-col gap-3">
      <Fields route={route} values={values} onChange={onChange} />
      {route.body?.json && <Body values={values} onChange={onChange} />}
    </div>
  ) : null;
