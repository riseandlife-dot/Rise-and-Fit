import type { RisingLifeClient } from "../client";
import type {
  LinkedStudentRow,
  ProfessionalLinkWithStudent,
  StudentLinkWithProfessional,
} from "@rising-life/types";

const STUDENT_LINK_SELECT =
  "*, student:profiles!student_professional_links_student_id_fkey(id, full_name, email, avatar_url)";
const PROFESSIONAL_LINK_SELECT =
  "*, professional:profiles!student_professional_links_professional_id_fkey(id, full_name, email, avatar_url)";
const LINKED_STUDENTS_SELECT =
  "student_id, student:profiles!student_professional_links_student_id_fkey(id, full_name, email, avatar_url, student_profiles(*))";

/** Professional view: every student relationship (any status), most recent first. */
export async function getMyStudentLinks(
  client: RisingLifeClient,
): Promise<ProfessionalLinkWithStudent[]> {
  const { data, error } = await client
    .from("student_professional_links")
    .select<typeof STUDENT_LINK_SELECT, ProfessionalLinkWithStudent>(STUDENT_LINK_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Student view: every professional relationship (any status), most recent first. */
export async function getMyProfessionalLinks(
  client: RisingLifeClient,
): Promise<StudentLinkWithProfessional[]> {
  const { data, error } = await client
    .from("student_professional_links")
    .select<typeof PROFESSIONAL_LINK_SELECT, StudentLinkWithProfessional>(PROFESSIONAL_LINK_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getPendingLinkRequestsForStudent(
  client: RisingLifeClient,
): Promise<StudentLinkWithProfessional[]> {
  const { data, error } = await client
    .from("student_professional_links")
    .select<typeof PROFESSIONAL_LINK_SELECT, StudentLinkWithProfessional>(PROFESSIONAL_LINK_SELECT)
    .eq("status", "pending")
    .order("requested_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Professional-initiated: request a link to a student by email. Creates a 'pending' row. */
export async function requestStudentLink(client: RisingLifeClient, studentEmail: string) {
  const { data, error } = await client.rpc("request_student_link", {
    p_student_email: studentEmail,
  });
  if (error) throw error;
  return data;
}

/** Student-initiated: redeem a professional's invite code. Creates an 'active' row. */
export async function redeemInviteCode(client: RisingLifeClient, code: string) {
  const { data, error } = await client.rpc("redeem_invite_code", {
    p_code: code.toUpperCase(),
  });
  if (error) throw error;
  return data;
}

/** Student accepts or declines a pending request from a professional. */
export async function respondToLinkRequest(
  client: RisingLifeClient,
  linkId: string,
  decision: "active" | "declined",
) {
  const { data, error } = await client
    .from("student_professional_links")
    .update({ status: decision })
    .eq("id", linkId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Either side ends an active link. */
export async function endLink(client: RisingLifeClient, linkId: string) {
  const { data, error } = await client
    .from("student_professional_links")
    .update({ status: "ended" })
    .eq("id", linkId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Students actively linked to the current professional, with their student profile. */
export async function getLinkedStudents(client: RisingLifeClient): Promise<LinkedStudentRow[]> {
  const { data, error } = await client
    .from("student_professional_links")
    .select<typeof LINKED_STUDENTS_SELECT, LinkedStudentRow>(LINKED_STUDENTS_SELECT)
    .eq("status", "active")
    .order("responded_at", { ascending: false });
  if (error) throw error;
  return data;
}
