using Volo.Abp.Settings;

namespace Orbit.Settings;

public class OrbitSettingDefinitionProvider : SettingDefinitionProvider
{
    public override void Define(ISettingDefinitionContext context)
    {
        //Define your own settings here. Example:
        //context.Add(new SettingDefinition(OrbitSettings.MySetting1));
    }
}
