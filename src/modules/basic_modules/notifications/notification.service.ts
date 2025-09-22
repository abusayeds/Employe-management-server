import { TNotification } from "./notification.interface";
import { NotificationModel } from "./notification.model";

const createNotificationDB = async (payload: TNotification) => {
    const createNotification = await NotificationModel.create(payload)
    if (createNotification) {
        console.log(`Notification  log :  ${createNotification}}`);
        return createNotification

    } else {
        return "failed to create notifiction"
    }
}

export const notifucationService = {
    createNotificationDB
}