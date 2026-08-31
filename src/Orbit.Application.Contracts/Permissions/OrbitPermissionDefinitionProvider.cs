using Orbit.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;
using Volo.Abp.MultiTenancy;

namespace Orbit.Permissions;

public class OrbitPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var myGroup = context.AddGroup(OrbitPermissions.GroupName);

        myGroup.AddPermission(OrbitPermissions.AdminConsoleAccess, L("Permission:AdminConsole.Access"));
        myGroup.AddPermission(OrbitPermissions.AdminConsoleCustomization, L("Permission:AdminConsole.Customization"));
        //Define your own permissions here. Example:
        //myGroup.AddPermission(OrbitPermissions.MyPermission1, L("Permission:MyPermission1"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<OrbitResource>(name);
    }
}
