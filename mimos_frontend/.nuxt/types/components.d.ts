
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T

type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T

interface _GlobalComponents {
  'AdminLayoutHeader': typeof import("../../components/admin/AdminLayoutHeader.vue")['default']
  'AdminSidebar': typeof import("../../components/admin/AdminSidebar.vue")['default']
  'AdminBordadoForm': typeof import("../../components/admin/BordadoForm.vue")['default']
  'AdminInsumoForm': typeof import("../../components/admin/InsumoForm.vue")['default']
  'AdminParteGenericaForm': typeof import("../../components/admin/ParteGenericaForm.vue")['default']
  'AdminProcessoForm': typeof import("../../components/admin/ProcessoForm.vue")['default']
  'AdminProdutoBaseForm': typeof import("../../components/admin/ProdutoBaseForm.vue")['default']
  'AdminProdutoReceitaForm': typeof import("../../components/admin/ProdutoReceitaForm.vue")['default']
  'AdminReceitaBordadoForm': typeof import("../../components/admin/ReceitaBordadoForm.vue")['default']
  'AdminReceitaInsumoForm': typeof import("../../components/admin/ReceitaInsumoForm.vue")['default']
  'AdminReceitaProcessoForm': typeof import("../../components/admin/ReceitaProcessoForm.vue")['default']
  'AdminReceitaVariacaoForm': typeof import("../../components/admin/ReceitaVariacaoForm.vue")['default']
  'AdminVariacaoParteForm': typeof import("../../components/admin/VariacaoParteForm.vue")['default']
  'AdminReceitas[id]': typeof import("../../components/admin/receitas/[id].vue")['default']
  'BaseButton': typeof import("../../components/base/BaseButton.vue")['default']
  'BaseCard': typeof import("../../components/base/BaseCard.vue")['default']
  'BaseError': typeof import("../../components/base/BaseError.vue")['default']
  'BaseLoading': typeof import("../../components/base/BaseLoading.vue")['default']
  'NuxtWelcome': typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  'NuxtLayout': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  'NuxtErrorBoundary': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  'ClientOnly': typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  'DevOnly': typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  'ServerPlaceholder': typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  'NuxtLink': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  'NuxtLoadingIndicator': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  'NuxtTime': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  'NuxtRouteAnnouncer': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  'NuxtImg': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  'NuxtPicture': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  'NuxtPage': typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  'NoScript': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  'Link': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  'Base': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  'Title': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  'Meta': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  'Style': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  'Head': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  'Html': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  'Body': typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  'NuxtIsland': typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  'LazyAdminLayoutHeader': LazyComponent<typeof import("../../components/admin/AdminLayoutHeader.vue")['default']>
  'LazyAdminSidebar': LazyComponent<typeof import("../../components/admin/AdminSidebar.vue")['default']>
  'LazyAdminBordadoForm': LazyComponent<typeof import("../../components/admin/BordadoForm.vue")['default']>
  'LazyAdminInsumoForm': LazyComponent<typeof import("../../components/admin/InsumoForm.vue")['default']>
  'LazyAdminParteGenericaForm': LazyComponent<typeof import("../../components/admin/ParteGenericaForm.vue")['default']>
  'LazyAdminProcessoForm': LazyComponent<typeof import("../../components/admin/ProcessoForm.vue")['default']>
  'LazyAdminProdutoBaseForm': LazyComponent<typeof import("../../components/admin/ProdutoBaseForm.vue")['default']>
  'LazyAdminProdutoReceitaForm': LazyComponent<typeof import("../../components/admin/ProdutoReceitaForm.vue")['default']>
  'LazyAdminReceitaBordadoForm': LazyComponent<typeof import("../../components/admin/ReceitaBordadoForm.vue")['default']>
  'LazyAdminReceitaInsumoForm': LazyComponent<typeof import("../../components/admin/ReceitaInsumoForm.vue")['default']>
  'LazyAdminReceitaProcessoForm': LazyComponent<typeof import("../../components/admin/ReceitaProcessoForm.vue")['default']>
  'LazyAdminReceitaVariacaoForm': LazyComponent<typeof import("../../components/admin/ReceitaVariacaoForm.vue")['default']>
  'LazyAdminVariacaoParteForm': LazyComponent<typeof import("../../components/admin/VariacaoParteForm.vue")['default']>
  'LazyAdminReceitas[id]': LazyComponent<typeof import("../../components/admin/receitas/[id].vue")['default']>
  'LazyBaseButton': LazyComponent<typeof import("../../components/base/BaseButton.vue")['default']>
  'LazyBaseCard': LazyComponent<typeof import("../../components/base/BaseCard.vue")['default']>
  'LazyBaseError': LazyComponent<typeof import("../../components/base/BaseError.vue")['default']>
  'LazyBaseLoading': LazyComponent<typeof import("../../components/base/BaseLoading.vue")['default']>
  'LazyNuxtWelcome': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  'LazyNuxtLayout': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  'LazyNuxtErrorBoundary': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  'LazyClientOnly': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  'LazyDevOnly': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  'LazyServerPlaceholder': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  'LazyNuxtLink': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  'LazyNuxtLoadingIndicator': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  'LazyNuxtTime': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  'LazyNuxtRouteAnnouncer': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  'LazyNuxtImg': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  'LazyNuxtPicture': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  'LazyNuxtPage': LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  'LazyNoScript': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  'LazyLink': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  'LazyBase': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  'LazyTitle': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  'LazyMeta': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  'LazyStyle': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  'LazyHead': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  'LazyHtml': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  'LazyBody': LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  'LazyNuxtIsland': LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
