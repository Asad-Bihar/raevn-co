CREATE POLICY "Users manage own review images"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'review-images' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'review-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Admins read review images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'review-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete review images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'review-images' AND public.has_role(auth.uid(), 'admin'));
