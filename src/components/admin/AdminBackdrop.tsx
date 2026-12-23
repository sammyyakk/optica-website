import s from "./admin.module.css";

/** Quiet ambient layer shared by the admin screens. CSS only. */
export default function AdminBackdrop() {
  return <div aria-hidden className={s.backdrop} />;
}
