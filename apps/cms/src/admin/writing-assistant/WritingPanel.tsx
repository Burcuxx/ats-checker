import { useState } from 'react';
import { Box, Button, Field, Flex, Textarea, Typography } from '@strapi/design-system';
import { isAbortError, useFetchClient, useNotification } from '@strapi/strapi/admin';
import { useArticleForm } from '../article/use-article-form';

type Task = 'draft' | 'improve' | 'describe';
type Description = { titles: string[]; description: string };

/** Shown next to the editor of an article. It changes a field only after a click, and nothing is saved by itself. */
export function WritingPanel() {
  const { values, setField } = useArticleForm();
  const { post } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [notes, setNotes] = useState('');
  const [running, setRunning] = useState<Task | null>(null);
  /** The answer, and the text of the article at the moment the AI was asked. */
  const [suggestion, setSuggestion] = useState<{ body: string; previousBody: string } | null>(null);
  const [description, setDescription] = useState<Description | null>(null);

  const article = values.body?.trim() ? `# ${values.title ?? ''}\n\n${values.body}` : '';

  const currentBody = values.body ?? '';

  async function run(task: Task, text: string) {
    const previousBody = currentBody;
    setRunning(task);
    try {
      const { data } = await post<Description | { body: string }>('/writing-assistant', { task, text });
      if ('body' in data) setSuggestion({ body: data.body, previousBody });
      else setDescription(data);
    } catch (error) {
      if (isAbortError(error)) return; // The author left the page
      toggleNotification({ type: 'danger', message: 'The AI service did not answer. Check the API key and try again.' });
    } finally {
      setRunning(null);
    }
  }

  const hasNewerText = suggestion !== null && suggestion.previousBody !== currentBody;

  const taskButton = (task: Task, label: string, text: string) => (
    <Button
      fullWidth
      variant="secondary"
      loading={running === task}
      disabled={!text.trim() || running !== null}
      onClick={() => run(task, text)}
    >
      {label}
    </Button>
  );

  return (
    <Flex direction="column" alignItems="stretch" gap={3} width="100%">
      <Field.Root hint="Facts, sources and your own opinion. The AI must not make them up.">
        <Field.Label>Notes for a draft</Field.Label>
        <Textarea value={notes} onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(event.target.value)} />
        <Field.Hint />
      </Field.Root>
      {taskButton('draft', 'Write a draft', notes.trim() && `Title: ${values.title ?? ''}\n\nNotes:\n${notes}`)}
      {taskButton('improve', 'Improve my text', article)}
      {taskButton('describe', 'Suggest title and description', article)}

      {suggestion && (
        <Flex direction="column" alignItems="stretch" gap={2}>
          <Typography variant="sigma">Suggested text</Typography>
          <Box background="neutral100" padding={3} hasRadius maxHeight="320px" overflow="auto">
            <Typography style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{suggestion.body}</Typography>
          </Box>
          {hasNewerText && (
            <Typography textColor="danger600">
              You changed the text after you asked. Replacing it removes those changes.
            </Typography>
          )}
          <Button
            fullWidth
            variant={hasNewerText ? 'danger' : 'default'}
            onClick={() => {
              setField('body', suggestion.body, 'richtext');
              setSuggestion(null);
            }}
          >
            {currentBody.trim() ? 'Replace my text' : 'Use this text'}
          </Button>
          <Button fullWidth variant="tertiary" onClick={() => setSuggestion(null)}>
            Discard
          </Button>
        </Flex>
      )}

      {description && (
        <Flex direction="column" alignItems="stretch" gap={2}>
          <Typography variant="sigma">Suggested titles</Typography>
          {description.titles.map((title) => (
            <Flex key={title} justifyContent="space-between" gap={2}>
              <Typography>{title}</Typography>
              <Button size="S" variant="tertiary" onClick={() => setField('title', title)}>
                Use
              </Button>
            </Flex>
          ))}
          <Typography variant="sigma">Suggested description</Typography>
          <Flex justifyContent="space-between" gap={2}>
            <Typography>{description.description}</Typography>
            <Button size="S" variant="tertiary" onClick={() => setField('description', description.description, 'text')}>
              Use
            </Button>
          </Flex>
        </Flex>
      )}
    </Flex>
  );
}
