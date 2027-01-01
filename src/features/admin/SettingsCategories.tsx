"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Input, Select } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { showServerErrors } from "@/features/admin/formErrors";
import { categorySchema } from "@/features/admin/settingsSchema";
import type { Category } from "@/features/admin/settingsTypes";
import { useSave } from "@/features/admin/useSave";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function SettingsCategories() {
  const { t } = useLanguage();
  const list = useApi<Category[]>("/admin/categories");
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  return (
    <>
      <AddCategory onDone={list.reload} />
      <DataTable
        list={list}
        emptyTitle={t("No categories yet", "এখনো কোনো ক্যাটাগরি নেই")}
        columns={[
          {
            label: t("Name", "নাম"),
            width: "w-[41%]",
            cell: (category) => (
              <span className="inline-flex flex-wrap items-center gap-2">
                {category.name}
                {!category.isActive && <CodeBadge status="INACTIVE" />}
              </span>
            ),
          },
          { label: t("Slug", "স্লাগ"), width: "w-[41%]", cell: (category) => category.slug },
          {
            label: t("Action", "করণীয়"),
            width: "w-[18%]",
            cell: (category) => (
              <div className="flex gap-1.5">
                <Button size="small" variant="secondary" onClick={() => setEditing(category)}>{t("Edit", "সম্পাদনা")}</Button>
                <Button size="small" variant="ghost" onClick={() => setDeleting(category)}>{t("Delete", "মুছুন")}</Button>
              </div>
            ),
          },
        ]}
      />
      {editing && <EditCategoryDialog category={editing} onClose={() => setEditing(null)} onDone={list.reload} />}
      {deleting && <DeleteCategoryDialog category={deleting} onClose={() => setDeleting(null)} onDone={list.reload} />}
    </>
  );
}

function AddCategory({ onDone }: Readonly<{ onDone: () => void }>) {
  const { t } = useLanguage();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(categorySchema(t).pick({ name: true })),
    defaultValues: { name: "" },
  });

  const add = handleSubmit(async (values) => {
    try {
      await api.post("/admin/categories", values);
      showToast({ title: t("Category added", "ক্যাটাগরি যোগ হয়েছে") });
      reset();
      onDone();
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  return (
    <form onSubmit={add} noValidate className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <Input
          label={t("New category", "নতুন ক্যাটাগরি")}
          placeholder={t("Category name", "ক্যাটাগরির নাম")}
          {...register("name")}
          error={errors.name?.message ?? errors.root?.message}
        />
      </div>
      <Button type="submit" className="mt-6 w-[120px]" loading={isSubmitting}>{t("Add", "যোগ করুন")}</Button>
    </form>
  );
}

interface CategoryDialogProps {
  category: Category;
  onClose: () => void;
  onDone: () => void;
}

function EditCategoryDialog({ category, onClose, onDone }: Readonly<CategoryDialogProps>) {
  const { t } = useLanguage();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(categorySchema(t)),
    defaultValues: { name: category.name, isActive: category.isActive ? "yes" : "no" },
  });

  const save = handleSubmit(async (values) => {
    try {
      await api.patch(`/admin/categories/${category.id}`, values);
      showToast({ title: t("Category saved", "ক্যাটাগরি সংরক্ষণ হয়েছে") });
      onDone();
      onClose();
    } catch (reason) {
      showServerErrors(setError, reason);
    }
  });

  return (
    <Modal open title={t("Edit category", "ক্যাটাগরি সম্পাদনা")} busy={isSubmitting} onClose={onClose}>
      <p className="text-sm text-muted">
        {t("Inactive categories are hidden from new listings.", "নিষ্ক্রিয় ক্যাটাগরি নতুন লিস্টিংয়ে দেখায় না।")}
      </p>
      <form onSubmit={save} noValidate className="flex flex-col gap-3">
        <Input label={t("Name", "নাম")} {...register("name")} error={errors.name?.message} />
        <Select label={t("Active", "চলমান")} {...register("isActive")}>
          <option value="yes">{t("Yes", "হ্যাঁ")}</option>
          <option value="no">{t("No", "না")}</option>
        </Select>
        {errors.root && <p role="alert" className="text-sm text-danger">{errors.root.message}</p>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={isSubmitting} onClick={onClose}>{t("Cancel", "বাতিল")}</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{t("Save", "সংরক্ষণ")}</Button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteCategoryDialog({ category, onClose, onDone }: Readonly<CategoryDialogProps>) {
  const { t } = useLanguage();
  const { busy, error, save } = useSave();

  async function remove() {
    if (await save(() => api.delete(`/admin/categories/${category.id}`), t("Category deleted", "ক্যাটাগরি মোছা হয়েছে"))) {
      onDone();
      onClose();
    }
  }

  return (
    <ConfirmDialog
      open
      danger
      busy={busy}
      error={error}
      title={t("Are you sure?", "আপনি কি নিশ্চিত?")}
      message={t(`"${category.name}" will be deleted for good.`, `"${category.name}" স্থায়ীভাবে মুছে যাবে।`)}
      confirmLabel={t("Delete", "মুছুন")}
      onConfirm={remove}
      onCancel={onClose}
    />
  );
}
