'use client';

import SiteLayout from '../_layouts/SiteLayout';
import EditLayout from './EditPageLayout';

export default function EditPage() {
  return (
    <SiteLayout hideFooter>
      <EditLayout />
    </SiteLayout>
  );
}
