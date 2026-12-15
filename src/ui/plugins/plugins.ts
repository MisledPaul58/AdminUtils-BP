import { Translations } from "../../utils/translations";
import { DB } from "../../database/databaseManager";
import { ActionButton, ActionForm, Form } from "../builder";
import { UiIndex } from "../index";

const pluginsMain: ActionForm = {
    type: "action",
    title: Translations.Ui.Plugins.Main.Title,
    elements: [
        {
            type: "button",
            text: () => DB.Permissions.get("-auEnabled") ? `§l§a${Translations.Ui.Plugins.Main.PermissionsButtonText}§r` : `§c${Translations.Ui.Plugins.Main.PermissionsButtonText}§r`,
            subText: Translations.Ui.General.SubTextManage,
            icon: "",
            permission: "ui.plugins.permissions",
            action: (context) => {
                context.goTo("permissions");
            }
        } as ActionButton,
        {
            type: "button",
            text: () => DB.ChatRanks.get("-auEnabled") ? "§l§a%plugins.chatRanks§r" : "§c%plugins.chatRanks§r",
            subText: "%ui.subText.manage",
            permission: "ui.plugins.chatRanks",
            action: (context) => {

            }
        } as ActionButton
    ]
}

import { UiLoader } from "../uiLoader";
import { permissions, managePermissions, addPermission, addPermissionChoice, addPermissionByIndex, editPermission } from "./permissions/permissions";
import { manageInheritance, addParent, manageSelectedParent } from "./permissions/holder";
import { createGroup, groupConfig, groupProperties, groups } from "./permissions/group";
import { users, userConfig } from "./permissions/user";

class PluginsLoader extends UiLoader {
    uiIndex: UiIndex = {
        pluginsMain,
        permissions,
        managePermissions,
        addPermissionChoice,
        addPermissionByIndex,
        addPermission,
        editPermission,
        manageInheritance,
        addParent,
        manageSelectedParent,
        createGroup,
        groupConfig,
        groupProperties,
        groups,
        users,
        userConfig,


    }
}

export const pluginsLoader = new PluginsLoader();
