using Microsoft.EntityFrameworkCore;
using Volo.Abp.AuditLogging.EntityFrameworkCore;
using Orbit.AppUsers;
using Orbit.LifeAreas;
using Orbit.Habits;
using Orbit.Occurrences;
using Orbit.FirstOrbit;
using Volo.Abp.BackgroundJobs.EntityFrameworkCore;
using Volo.Abp.BlobStoring.Database.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore.Modeling;
using Volo.Abp.FeatureManagement.EntityFrameworkCore;
using Volo.Abp.Identity;
using Volo.Abp.Identity.UserInvitations;
using Volo.Abp.Identity.EntityFrameworkCore;
using Volo.Abp.PermissionManagement.EntityFrameworkCore;
using Volo.Abp.SettingManagement.EntityFrameworkCore;
using Volo.Abp.OpenIddict.EntityFrameworkCore;
using Volo.Abp.LanguageManagement.EntityFrameworkCore;
using Volo.Abp.TextTemplateManagement.EntityFrameworkCore;
using Volo.Saas.EntityFrameworkCore;
using Volo.Saas.Editions;
using Volo.Saas.Tenants;
using Volo.Abp.Gdpr;

namespace Orbit.EntityFrameworkCore;

[ReplaceDbContext(typeof(IIdentityProDbContext))]
[ReplaceDbContext(typeof(ISaasDbContext))]
[ConnectionStringName("Default")]
public class OrbitDbContext :
    AbpDbContext<OrbitDbContext>,
    ISaasDbContext,
    IIdentityProDbContext
{
    /* Add DbSet properties for your Aggregate Roots / Entities here. */

    public DbSet<AppUser> AppUsers { get; set; }
    public DbSet<LifeArea> LifeAreas { get; set; }
    public DbSet<Habit> Habits { get; set; }
    public DbSet<HabitVersion> HabitVersions { get; set; }
    public DbSet<HabitOccurrence> HabitOccurrences { get; set; }
    public DbSet<RhythmProfile> RhythmProfiles { get; set; }

    #region Entities from the modules

    /* Notice: We only implemented IIdentityProDbContext and ISaasDbContext
     * and replaced them for this DbContext. This allows you to perform JOIN
     * queries for the entities of these modules over the repositories easily. You
     * typically don't need that for other modules. But, if you need, you can
     * implement the DbContext interface of the needed module and use ReplaceDbContext
     * attribute just like IIdentityProDbContext and ISaasDbContext.
     *
     * More info: Replacing a DbContext of a module ensures that the related module
     * uses this DbContext on runtime. Otherwise, it will use its own DbContext class.
     */

    // Identity
    public DbSet<IdentityUser> Users { get; set; }
    public DbSet<IdentityRole> Roles { get; set; }
    public DbSet<IdentityClaimType> ClaimTypes { get; set; }
    public DbSet<OrganizationUnit> OrganizationUnits { get; set; }
    public DbSet<IdentitySecurityLog> SecurityLogs { get; set; }
    public DbSet<IdentityLinkUser> LinkUsers { get; set; }
    public DbSet<IdentityUserDelegation> UserDelegations { get; set; }
    public DbSet<IdentitySession> Sessions { get; set; }
    public DbSet<UserInvitation> UserInvitations { get; set; }

    // SaaS
    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<Edition> Editions { get; set; }
    public DbSet<TenantConnectionString> TenantConnectionStrings { get; set; }

    #endregion

    public OrbitDbContext(DbContextOptions<OrbitDbContext> options)
        : base(options)
    {

    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        /* Include modules to your migration db context */

        builder.ConfigurePermissionManagement();
        builder.ConfigureSettingManagement();
        builder.ConfigureBackgroundJobs();
        builder.ConfigureAuditLogging();
        builder.ConfigureFeatureManagement();
        builder.ConfigureIdentityPro();
        builder.ConfigureOpenIddictPro();
        builder.ConfigureLanguageManagement();
        builder.ConfigureSaas();
        builder.ConfigureTextTemplateManagement();
        builder.ConfigureGdpr();
        builder.ConfigureBlobStoring();
        
        /* Configure your own tables/entities inside here */

        builder.Entity<AppUser>(b =>
        {
            b.ToTable("AppUsers", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.UserName).IsRequired().HasMaxLength(AppUserConsts.MaxUserNameLength);
            b.Property(x => x.Email).HasMaxLength(AppUserConsts.MaxEmailLength);
            b.Property(x => x.Name).HasMaxLength(AppUserConsts.MaxNameLength);
            b.Property(x => x.Surname).HasMaxLength(AppUserConsts.MaxSurnameLength);
            b.Property(x => x.PhoneNumber).HasMaxLength(AppUserConsts.MaxPhoneNumberLength);
            b.HasIndex(x => x.UserName);
        });

        builder.Entity<LifeArea>(b =>
        {
            b.ToTable(OrbitConsts.DbTablePrefix + "LifeAreas", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.Name).IsRequired().HasMaxLength(LifeAreaConsts.MaxNameLength);
            b.Property(x => x.NormalizedName).IsRequired().HasMaxLength(LifeAreaConsts.MaxNameLength);
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.NormalizedName }).IsUnique();
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.IsArchived, x.DisplayOrder });
        });

        builder.Entity<Habit>(b =>
        {
            b.ToTable(OrbitConsts.DbTablePrefix + "Habits", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.Name).IsRequired().HasMaxLength(HabitConsts.MaxNameLength);
            b.HasIndex(x => new { x.TenantId, x.OwnerId, x.IsArchived });
            b.HasOne<LifeArea>().WithMany().HasForeignKey(x => x.LifeAreaId).OnDelete(DeleteBehavior.Restrict);
            b.HasMany(x => x.Versions).WithOne().HasForeignKey(x => x.HabitId).OnDelete(DeleteBehavior.Cascade);
            b.Navigation(x => x.Versions).UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        builder.Entity<HabitVersion>(b =>
        {
            b.ToTable(OrbitConsts.DbTablePrefix + "HabitVersions", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.Title).IsRequired().HasMaxLength(HabitConsts.MaxVersionTitleLength);
            b.HasIndex(x => new { x.HabitId, x.Mode }).IsUnique();
        });

        builder.Entity<HabitOccurrence>(b =>
        {
            b.ToTable(OrbitConsts.DbTablePrefix + "HabitOccurrences", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.TimeZoneId).IsRequired().HasMaxLength(HabitOccurrenceConsts.MaxTimeZoneIdLength);
            b.Property(x => x.Source).HasDefaultValue(HabitOccurrenceSource.RecurringSchedule);
            b.Property(x => x.Status).HasDefaultValue(HabitOccurrenceStatus.Scheduled);
            b.Property(x => x.CompletedVersionTitle).HasMaxLength(HabitConsts.MaxVersionTitleLength);
            b.Property(x => x.CompletionTimeZoneId).HasMaxLength(HabitOccurrenceConsts.MaxTimeZoneIdLength);
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.HabitId, x.LocalDate }).IsUnique();
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.LocalDate });
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.CompletionClientMutationId }).IsUnique();
            b.HasOne<Habit>().WithMany().HasForeignKey(x => x.HabitId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<LifeArea>().WithMany().HasForeignKey(x => x.LifeAreaId).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<RhythmProfile>(b =>
        {
            b.ToTable(OrbitConsts.DbTablePrefix + "RhythmProfiles", OrbitConsts.DbSchema);
            b.ConfigureByConvention();
            b.Property(x => x.TimeZoneId).HasMaxLength(FirstOrbitConsts.MaxTimeZoneIdLength);
            b.Property(x => x.LifeAreaName).HasMaxLength(LifeAreaConsts.MaxNameLength);
            b.Property(x => x.Outcome).HasMaxLength(FirstOrbitConsts.MaxOutcomeLength);
            b.Property(x => x.HabitName).HasMaxLength(HabitConsts.MaxNameLength);
            b.Property(x => x.DefaultActionTitle).HasMaxLength(HabitConsts.MaxVersionTitleLength);
            b.Property(x => x.MinimumActionTitle).HasMaxLength(HabitConsts.MaxVersionTitleLength);
            b.HasIndex(x => new { x.ScopeId, x.OwnerId }).IsUnique();
            b.HasIndex(x => new { x.ScopeId, x.Status, x.CurrentStep });
            b.HasIndex(x => new { x.ScopeId, x.OwnerId, x.CompletionClientMutationId }).IsUnique();
        });

        //builder.Entity<YourEntity>(b =>
        //{
        //    b.ToTable(OrbitConsts.DbTablePrefix + "YourEntities", OrbitConsts.DbSchema);
        //    b.ConfigureByConvention(); //auto configure for the base class props
        //    //...
        //});
    }
}
