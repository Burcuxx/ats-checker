import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Flex, Link, Typography } from '@strapi/design-system';
import { useFetchClient, Widget } from '@strapi/strapi/admin';
import { type ArticleFields, findProblems } from '../../article-checks';

type Draft = ArticleFields & { documentId: string; publishedOn: string | null; status: 'draft' | 'modified' | 'published' };

const ARTICLES = '/content-manager/collection-types/api::article.article';

function describe(draft: Draft) {
  const problems = findProblems(draft).length;
  return [
    draft.status === 'modified' ? 'Changes not published' : 'Not published',
    !draft.publishedOn && 'no publish date',
    problems && `${problems} to check`,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The articles that readers do not see yet in their latest version, and what is left to do. */
export function DraftsWidget() {
  const { get } = useFetchClient();
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    get<{ results: Draft[] }>(ARTICLES, {
      params: { status: 'draft', sort: 'updatedAt:DESC', pageSize: 100 },
      signal: request.signal,
    })
      .then(({ data }) => setDrafts(data.results.filter(({ status }) => status !== 'published')))
      .catch(() => !request.signal.aborted && setFailed(true));
    return () => request.abort();
  }, [get]);

  if (failed) return <Widget.Error />;
  if (!drafts) return <Widget.Loading />;
  if (!drafts.length) return <Widget.NoData>Everything is published.</Widget.NoData>;

  return (
    <Flex tag="ul" direction="column" alignItems="stretch" gap={4}>
      {drafts.map((draft) => (
        <li key={draft.documentId}>
          <Link tag={RouterLink} to={`${ARTICLES}/${draft.documentId}`}>
            {draft.title || 'Untitled'}
          </Link>
          <Typography tag="p" variant="pi" textColor="neutral600">
            {describe(draft)}
          </Typography>
        </li>
      ))}
    </Flex>
  );
}
