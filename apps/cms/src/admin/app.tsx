import { Typography } from '@strapi/design-system';
import { Pencil } from '@strapi/icons';
import type { StrapiApp } from '@strapi/strapi/admin';
import { ChecksPanel } from './article/ChecksPanel';
import logo from './logo.svg';
import { theme } from './theme';
import { WritingPanel } from './writing-assistant/WritingPanel';

type PanelProps = { model: string; documentId?: string; activeTab: 'draft' | 'published' | null };
type Panel = (props: PanelProps) => { title: string; content: React.ReactNode } | null;
type ContentManagerApis = { addEditViewSidePanel: (panels: Panel[]) => void };

/** A panel next to the draft of an article. The published version cannot be edited, so there it would have no use. */
const articlePanel =
  (title: string, content: (isSaved: boolean) => React.ReactNode): Panel =>
  ({ model, documentId, activeTab }) =>
    model === 'api::article.article' && activeTab !== 'published' ? { title, content: content(!!documentId) } : null;

/** The statistics and lists of Strapi that the list of articles already shows. */
const REMOVED_WIDGETS = ['profile-info', 'key-statistics', 'chart-entries', 'last-edited-entries'];

export default {
  config: {
    locales: [],
    auth: { logo },
    menu: { logo },
    theme,
    tutorials: false,
    notifications: { releases: false },
    translations: {
      en: {
        'Auth.form.welcome.title': 'ATS Checker blog',
        'Auth.form.welcome.subtitle': 'Log in to write and publish articles',
        'HomePage.header.subtitle': 'The blog of ATS Checker',
      },
    },
  },
  register(app: StrapiApp) {
    app.widgets.register((widgets) => [
      {
        id: 'drafts',
        icon: Pencil,
        title: { id: 'drafts-widget.title', defaultMessage: 'Drafts to finish' },
        component: async () => (await import('./home/DraftsWidget')).DraftsWidget,
      },
      ...widgets.filter(({ id }) => !REMOVED_WIDGETS.includes(id)),
    ]);
  },
  bootstrap(app: StrapiApp) {
    const { addEditViewSidePanel } = app.getPlugin('content-manager').apis as ContentManagerApis;
    addEditViewSidePanel([
      articlePanel('Before you publish', () => <ChecksPanel />),
      // The first save opens a new page, which would throw away the notes and the answer of the AI
      articlePanel('Writing assistant', (isSaved) =>
        isSaved ? <WritingPanel /> : <Typography textColor="neutral600">Save the article once to use it.</Typography>,
      ),
    ]);
  },
};
