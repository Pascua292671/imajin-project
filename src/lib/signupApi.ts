import axios from "axios";
import { format } from "date-fns";

export const SIGNUP_ENDPOINT = "http://localhost:5000/api/auth/register";

export function usernameRule(username: string) {
  return /^[a-zA-Z0-9._-]{3,50}$/.test(username);
}

export function buildCommonPayload(values: {
  email: string;
  username: string;
  password: string;
  phone_no: string;
  address: string;
  age: number;
  birth_date: Date;
}) {
  return {
    email: values.email,
    username: values.username,
    password: values.password,
    phone_no: values.phone_no,
    address: values.address,
    age: values.age,
    birth_date: format(values.birth_date, "yyyy-MM-dd"),
  };
}

export async function register(payload: any) {
  return axios.post(SIGNUP_ENDPOINT, payload, {
    headers: { "Content-Type": "application/json" },
  });
}