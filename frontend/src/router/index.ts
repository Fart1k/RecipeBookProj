import { createRouter, createWebHistory } from "vue-router";
import RecipesView from "../views/RecipesView.vue";
import RegisterView from "../views/RegisterView.vue";
import LoginView from "../views/LoginView.vue";
import { currentUser, authReady } from "../services/authenticationsServices";
import CollectionsView from "../views/CollectionsView.vue";
import UsersView from "../views/UsersView.vue";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: "/", redirect: "/recipes" },
        { path: "/recipes", name: "recipes", component: RecipesView, meta: { requiresAuth: true } },
        { path: "/register", name: "register", component: RegisterView, meta: { guestOnly: true } },
        { path: "/login", name: "login", component: LoginView, meta: { guestOnly: true } },
        { path: "/collections", name: "collections", component: CollectionsView, meta: { requiresAuth: true } },
        { path: "/users", name: "users", component: UsersView, meta: { requiresAuth: true, requiresAdmin: true } }
    ]
});

router.beforeEach(async (to) => {
    if (!authReady.value) {
        const { authenticationsServices } = await import("../services/authenticationsServices");
        await authenticationsServices.refresh();
    }

    if (to.meta.requiresAuth && !currentUser.value) return "/login";
    if (to.meta.guestOnly && currentUser.value) return "/recipes";
    if (to.meta.requiresAdmin && currentUser.value?.role?.toLowerCase() !== "admin") {
        return "/recipes";
    }
});

export default router;
