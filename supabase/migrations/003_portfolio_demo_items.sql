-- Add three editable demo projects to the TURATH gallery.
-- Safe to run more than once: each title is inserted only if it does not exist.
insert into public.portfolio_items (title, description, image_url, category, status)
select demo.title, demo.description, demo.image_url, demo.category, 'published'
from (values
  ('فيلا النخيل', 'تصميم معماري معاصر بواجهات أنيقة ومساحات خارجية هادئة.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85', 'العقارات'),
  ('تصميم داخلي فاخر', 'تجربة داخلية دافئة تجمع بين الخامات الطبيعية والإضاءة الهادئة.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85', 'التشطيبات'),
  ('مساحة معيشة عصرية', 'نموذج عرض لتصميم مساحة معيشة بتفاصيل بسيطة وعملية.', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85', 'التشطيبات')
) as demo(title, description, image_url, category)
where not exists (
  select 1 from public.portfolio_items existing where existing.title = demo.title
);
