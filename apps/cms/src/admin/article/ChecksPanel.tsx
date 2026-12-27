import { Flex, Typography } from '@strapi/design-system';
import { CheckCircle, WarningCircle } from '@strapi/icons';
import { findProblems } from '../../article-checks';
import { useArticleForm } from './use-article-form';

/** Shown next to the editor. It follows every change and only warns: publishing stays possible. */
export function ChecksPanel() {
  const { values } = useArticleForm();
  if (!values.body?.trim()) return <Typography textColor="neutral600">The checks start when there is a text.</Typography>;

  const problems = findProblems(values);
  if (!problems.length) {
    return (
      <Flex gap={2}>
        <CheckCircle fill="success600" aria-hidden />
        <Typography>No problems found.</Typography>
      </Flex>
    );
  }
  return (
    <Flex tag="ul" direction="column" alignItems="stretch" gap={2}>
      {problems.map((problem) => (
        <Flex tag="li" key={problem} gap={2} alignItems="flex-start">
          <WarningCircle fill="warning600" aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
          <Typography>{problem}</Typography>
        </Flex>
      ))}
    </Flex>
  );
}
