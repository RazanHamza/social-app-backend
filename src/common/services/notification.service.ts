import { getMessaging } from "firebase-admin/messaging";
import firebaseApp from "../../config/firebase.config.js";

class NotificationService {
  private readonly messaging = getMessaging(firebaseApp);

  sendNotification = async ({
    tokens,
    title,
    body,
    data,
  }: {
    tokens: string[];
    title: string;
    body: string;
    data?: Record<string, string>;
  }) => {
    if (!tokens.length) {
      return {
        successCount: 0,
        failureCount: 0,
      };
    }

    const response = await this.messaging.sendEach(
      tokens.map((token) => ({
        token,
        notification: {
          title,
          body,
        },
        ...(data && { data }),
      })),
    );

    return {
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  };
}

export default new NotificationService();
