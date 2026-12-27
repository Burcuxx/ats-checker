import { unstable_useContentManagerContext as useContentManagerContext } from '@strapi/strapi/admin';
import type { ArticleFields } from '../../article-checks';

type ArticleForm = {
  values: ArticleFields;
  onChange: (event: { target: { name: string; value: string; type: string } }) => void;
};

/** The fields of the open article, with the changes that are not saved yet. */
export function useArticleForm() {
  const { values, onChange } = useContentManagerContext().form as ArticleForm;
  return {
    values,
    setField: (name: keyof ArticleFields, value: string, type = 'string') =>
      onChange({ target: { name, value, type } }),
  };
}
