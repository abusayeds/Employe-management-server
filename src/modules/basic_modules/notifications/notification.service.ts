import { role } from "../../../utils/role";
import { getSocketIO } from "../../../utils/socket";
import { TNotification } from "./notification.interface";
import { NotificationModel } from "./notification.model";

const createNotificationDB = async (payload: TNotification) => {
    const createNotification: TNotification = await NotificationModel.create(payload)
    console.log(createNotification.target_id);
    if (createNotification) {
        if (createNotification) {
            console.log(`Notification log: ${createNotification}`);
            const io = getSocketIO();
            io.emit(`notification+${role.super_admin}`, createNotification);
            if (createNotification.target_id) {
                io.emit(`notification+${createNotification.target_id}`, createNotification);
            }
            return createNotification;
        } else {
            return "Failed to create notification";
        }
    } else {
        return "Failed to create notification";
    }
}

export const notifucationService = {
    createNotificationDB
}