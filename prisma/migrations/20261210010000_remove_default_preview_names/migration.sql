UPDATE "TemplateVersion"
SET "previewContent" = NULL
WHERE "previewContent"->'couple'->>'partnerOneName' = 'Alya'
  AND "previewContent"->'couple'->>'partnerTwoName' = 'Raka';
