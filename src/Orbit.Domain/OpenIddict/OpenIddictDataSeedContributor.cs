using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using OpenIddict.Abstractions;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.OpenIddict;
using Volo.Abp.OpenIddict.Applications;
using Volo.Abp.OpenIddict.Scopes;
using Volo.Abp.Uow;

namespace Orbit.OpenIddict;

/* Creates initial data that is needed to property run the application
 * and make client-to-server communication possible.
 */
public class OpenIddictDataSeedContributor : OpenIddictDataSeedContributorBase, IDataSeedContributor, ITransientDependency
{
    public OpenIddictDataSeedContributor(
        IConfiguration configuration,
        IOpenIddictApplicationRepository openIddictApplicationRepository,
        IAbpApplicationManager applicationManager,
        IOpenIddictScopeRepository openIddictScopeRepository,
        IOpenIddictScopeManager scopeManager)
        : base(configuration, openIddictApplicationRepository, applicationManager, openIddictScopeRepository, scopeManager)
    {
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateScopesAsync();
        await CreateApplicationsAsync();
    }

    private async Task CreateScopesAsync()
    {
        await CreateScopesAsync(new OpenIddictScopeDescriptor 
        {
            Name = "Orbit", 
            DisplayName = "Orbit API", 
            Resources = { "Orbit" }
        });
    }

    private async Task CreateApplicationsAsync()
    {
        var commonScopes = new List<string> {
            OpenIddictConstants.Permissions.Scopes.Address,
            OpenIddictConstants.Permissions.Scopes.Email,
            OpenIddictConstants.Permissions.Scopes.Phone,
            OpenIddictConstants.Permissions.Scopes.Profile,
            OpenIddictConstants.Permissions.Scopes.Roles,
            "Orbit"
        };

        var configurationSection = Configuration.GetSection("OpenIddict:Applications");

        // Console Test / React Client
        var appClientId = configurationSection["Orbit_App:ClientId"];
        if (!appClientId.IsNullOrWhiteSpace())
        {
            var appClientRootUrl = (configurationSection["Orbit_App:RootUrl"]
                ?? throw new InvalidOperationException("OpenIddict:Applications:Orbit_App:RootUrl is required."))
                .TrimEnd('/');
            await CreateOrUpdateApplicationAsync(
                applicationType: OpenIddictConstants.ApplicationTypes.Web,
                name: appClientId!,
                type: OpenIddictConstants.ClientTypes.Public,
                consentType: OpenIddictConstants.ConsentTypes.Implicit,
                displayName: "Console Test / React Application",
                secret: null,
                grantTypes: new List<string> {
                    OpenIddictConstants.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.GrantTypes.Password,
                    OpenIddictConstants.GrantTypes.ClientCredentials,
                    OpenIddictConstants.GrantTypes.RefreshToken,
                    "LinkLogin",
                    "Impersonation"
                },
                scopes: commonScopes,
                redirectUris: new List<string> { appClientRootUrl, appClientRootUrl + "/silent-renew.html" },
                postLogoutRedirectUris: new List<string> { appClientRootUrl },
                clientUri: appClientRootUrl,
                logoUri: "/images/clients/aspnetcore.svg"
            );
        }

        //AdminConsole Client
        var adminConsoleClientId = configurationSection["Orbit_AdminConsole:ClientId"];
        if (!adminConsoleClientId.IsNullOrWhiteSpace())
        {
            var adminConsoleRootUrl = (configurationSection["Orbit_AdminConsole:RootUrl"]
                ?? throw new InvalidOperationException("OpenIddict:Applications:Orbit_AdminConsole:RootUrl is required."))
                .TrimEnd('/');
            await CreateOrUpdateApplicationAsync(
                applicationType: OpenIddictConstants.ApplicationTypes.Web,
                name: adminConsoleClientId!,
                type: OpenIddictConstants.ClientTypes.Public,
                consentType: OpenIddictConstants.ConsentTypes.Implicit,
                displayName: "Admin Console Application",
                secret: null,
                grantTypes: new List<string> {
                    OpenIddictConstants.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.GrantTypes.RefreshToken,
                    "LinkLogin",
                    "Impersonation"
                },
                scopes: commonScopes,
                redirectUris: new List<string> { $"{adminConsoleRootUrl}/", $"{adminConsoleRootUrl}/silent-renew.html" },
                postLogoutRedirectUris: new List<string> { $"{adminConsoleRootUrl}/" },
                clientUri: adminConsoleRootUrl,
                logoUri: "/images/clients/aspnetcore.svg"
            );
        }


        //Mobile Client
        var mobileClientId = configurationSection["Orbit_Mobile:ClientId"];
        if (!mobileClientId.IsNullOrWhiteSpace())
        {
            var mobileRedirectUri = configurationSection["Orbit_Mobile:RedirectUri"]
                ?? throw new InvalidOperationException("OpenIddict:Applications:Orbit_Mobile:RedirectUri is required.");
            var mobilePostLogoutRedirectUri = configurationSection["Orbit_Mobile:PostLogoutRedirectUri"]
                ?? throw new InvalidOperationException("OpenIddict:Applications:Orbit_Mobile:PostLogoutRedirectUri is required.");
            await CreateOrUpdateApplicationAsync(
                applicationType: OpenIddictConstants.ApplicationTypes.Native,
                name: mobileClientId!,
                type: OpenIddictConstants.ClientTypes.Public,
                consentType: OpenIddictConstants.ConsentTypes.Implicit,
                displayName: "Mobile Application",
                secret: null,
                grantTypes: new List<string> {
                    OpenIddictConstants.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.GrantTypes.RefreshToken
                },
                scopes: commonScopes,
                redirectUris: new List<string> { mobileRedirectUri },
                postLogoutRedirectUris: new List<string> { mobilePostLogoutRedirectUri }
            );
        }

        // Swagger Client
        var swaggerClientId = configurationSection["Orbit_Swagger:ClientId"];
        if (!swaggerClientId.IsNullOrWhiteSpace())
        {
            var swaggerRootUrl = (configurationSection["Orbit_Swagger:RootUrl"]
                ?? throw new InvalidOperationException("OpenIddict:Applications:Orbit_Swagger:RootUrl is required."))
                .TrimEnd('/');

            await CreateOrUpdateApplicationAsync(
                applicationType: OpenIddictConstants.ApplicationTypes.Web,
                name: swaggerClientId!,
                type: OpenIddictConstants.ClientTypes.Public,
                consentType: OpenIddictConstants.ConsentTypes.Implicit,
                displayName: "Swagger Application",
                secret: null,
                grantTypes: new List<string> { OpenIddictConstants.GrantTypes.AuthorizationCode, },
                scopes: commonScopes,
                redirectUris: new List<string> { $"{swaggerRootUrl}/swagger/oauth2-redirect.html" },
                clientUri: swaggerRootUrl.EnsureEndsWith('/') + "swagger",
                logoUri: "/images/clients/swagger.svg"
            );
        }

    }
}
