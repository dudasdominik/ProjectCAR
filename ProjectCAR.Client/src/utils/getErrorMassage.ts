import axios from "axios";

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (data?.errors) {
      const messages = Object.values(data.errors)
        .flat()
        .filter(
          (value): value is string =>
            typeof value === "string"
        );

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (!error.response) {
      return "Nem sikerült kapcsolódni a szerverhez.";
    }

    if (error.response.status === 401) {
      return "Érvénytelen bejelentkezési adatok.";
    }

    if (error.response.status === 404) {
      return "A keresett elem nem található.";
    }
  }

  return "Váratlan hiba történt.";
}